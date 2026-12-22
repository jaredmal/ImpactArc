import {inbox,baseline,readAlert} from "./alerts.js";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import {site,roles,followedSite} from "./campuses.js";
import { project, person } from "./catalog.js";

const derive = promisify(scrypt);
export const digest = key => createHash("sha256").update(key).digest("hex");
const token = () => randomBytes(32).toString("hex");
export class Invalid extends Error {}
const check = (ok, message) => { if (!ok) throw new Invalid(message); };

export function openStore(file = process.env.DB_PATH || "data/impactarc.sqlite") {
  if (file !== ":memory:") mkdirSync(dirname(file), {recursive:true, mode:0o700});
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, handle TEXT UNIQUE, salt TEXT, secret BLOB,
      about TEXT DEFAULT '', listed INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (
      hash TEXT PRIMARY KEY, uid INTEGER REFERENCES users(id), expires INTEGER
    );
    CREATE TABLE IF NOT EXISTS affiliations (
      uid INTEGER REFERENCES users(id), site TEXT, role TEXT, visible INTEGER DEFAULT 0,
      PRIMARY KEY(uid,site)
    );
    CREATE TABLE IF NOT EXISTS marks (
      uid INTEGER REFERENCES users(id), kind TEXT, target TEXT, PRIMARY KEY(uid,kind,target)
    );
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL REFERENCES users(id),
      query TEXT NOT NULL, seen TEXT NOT NULL, paused INTEGER NOT NULL DEFAULT 0, UNIQUE(uid,query)
    );
    CREATE TABLE IF NOT EXISTS requests (
      id INTEGER PRIMARY KEY, uid INTEGER REFERENCES users(id), kind TEXT, target TEXT,
      email TEXT, title TEXT, message TEXT, status TEXT DEFAULT 'Pending review',
      created TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS newsletter (
      email TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
  // Existing marks lack a trustworthy date and are excluded from weekly comparisons.
  if(!db.prepare("PRAGMA table_info(marks)").all().some(c=>c.name==="marked_at"))
    db.exec("ALTER TABLE marks ADD COLUMN marked_at INTEGER");
  const run = (sql,...args) => db.prepare(sql).run(...args);
  const one = (sql,...args) => db.prepare(sql).get(...args);
  const all = (sql,...args) => db.prepare(sql).all(...args);
  function list(){
    const members = all("SELECT id,handle,about FROM users WHERE listed=1 AND handle IS NOT NULL ORDER BY handle");
    const tags = all(`SELECT uid,site,role FROM affiliations JOIN users ON users.id=uid
      WHERE listed=1 AND visible=1`);
    return members.map(m=>({...m,affiliations:tags.filter(a=>a.uid===m.id)}));
  }
  const lookup = key => one(`SELECT users.id,handle,about,listed FROM users JOIN sessions
    ON users.id=sessions.uid WHERE hash=? AND expires>unixepoch()`,digest(key));
  function session(uid, previous) {
    run("DELETE FROM sessions WHERE hash=? OR expires<=unixepoch()", digest(previous));
    const key = token();
    run("INSERT INTO sessions VALUES(?,?,unixepoch()+2592000)",digest(key),uid);
    return key;
  }
  function rising(){
    // Count once per account per period, including only active marks.
    return all(`WITH counts AS (
        SELECT target,
          count(DISTINCT CASE WHEN marked_at>unixepoch('now','-7 days') THEN uid END) recent,
          count(DISTINCT CASE WHEN marked_at<=unixepoch('now','-7 days') THEN uid END) previous
        FROM marks JOIN users ON users.id=marks.uid
        WHERE handle IS NOT NULL AND marked_at>unixepoch('now','-14 days')
        GROUP BY target)
      SELECT target FROM counts WHERE previous>=10 AND recent>previous
      ORDER BY recent-previous DESC,target`).map(r=>r.target).filter(project);
  }
  function state(key) {
    const user = lookup(key);
    const rows = user ? all("SELECT kind,target FROM marks WHERE uid=? ORDER BY rowid DESC",user.id) : [];
    const targets = kind => rows.filter(m=>m.kind===kind).map(m=>m.target);
    return {user,...inbox(user?all("SELECT id,query,seen,paused FROM alerts WHERE uid=? ORDER BY id DESC",user.id):[]), saved:targets("save"), following:targets("follow"), members:list(),
      affiliations:user?.handle?all("SELECT site,role,visible FROM affiliations WHERE uid=?",user.id):[],
      requests:user ? all("SELECT id,kind,target,title,status,created FROM requests WHERE uid=? ORDER BY id DESC",user.id) : []};
  }
  async function act(key, body) {
    let user = lookup(key);
    const field = (name,max=1000) => {
      const v = body[name]?.trim() || "";
      check(v && v.length<=max, "Check the required fields and their length.");
      return v;
    };
    const kind = field("kind",30);
    if(kind==="logout") {
      run("DELETE FROM sessions WHERE hash=?",digest(key));
      return {key:"", message:"Signed out."};
    }
    if(kind==="register" || kind==="login") {
      check(!user?.handle, "Sign out first.");
      const handle = field("handle",24).toLowerCase();
      check(/^[a-z][a-z0-9_]{2,23}$/.test(handle),"Use 3–24 letters, numbers or underscores, beginning with a letter.");
      check(body.password?.length>=12 && body.password.length<=128,"Use a password with 12–128 characters.");
      const found = one("SELECT * FROM users WHERE handle=?",handle);
      const salt = kind==="login" && found ? found.salt : token();
      const secret = await derive(body.password,salt,64);
      let uid;
      if(kind==="login") {
        check(found && timingSafeEqual(found.secret,secret),"Check your username and password.");
        uid=found.id;
        if(user && !user.handle) {
          run("INSERT OR IGNORE INTO marks(uid,kind,target,marked_at) SELECT ?,kind,target,marked_at FROM marks WHERE uid=?",uid,user.id);
          run("UPDATE OR IGNORE alerts SET uid=? WHERE uid=?",uid,user.id);
          run("DELETE FROM alerts WHERE uid=?",user.id);
          run("UPDATE requests SET uid=? WHERE uid=?",uid,user.id);
          run("DELETE FROM marks WHERE uid=?",user.id);
        }
      } else {
        check(!one("SELECT id FROM users WHERE handle=?",handle),"That username is taken.");
        uid=user?.id ?? run("INSERT INTO users DEFAULT VALUES").lastInsertRowid;
        check(run("UPDATE users SET handle=?,salt=?,secret=? WHERE id=? AND handle IS NULL",handle,salt,secret,uid).changes,"Please reload.");
      }
      return {key:session(uid,key),message:"Your library is connected."};
    }
    const email = () => {
      const address=field("email",254).toLowerCase();
      check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address),"Enter a valid email.");
      return address;
    };
    if(kind==="newsletter"){
      run("INSERT OR IGNORE INTO newsletter(email) VALUES(?)",email());
      return {message:"Your signup is recorded. Email delivery is pending pilot launch."};
    }
    const target = body.target || "";
    let nextKey;
    function owner(){
      if(!user) {
        const id=run("INSERT INTO users DEFAULT VALUES").lastInsertRowid;
        nextKey=session(id,key);
        user={id};
      }
      return user.id;
    }
    if(kind==="alert"){
      check(typeof body.query==="string" && body.query.length<2000 && readAlert(body.query),"Choose current search filters.");
      const uid=owner();
      check(one("SELECT count(*) AS count FROM alerts WHERE uid=?",uid).count<40,"Remove a saved search before adding more.");
      run("INSERT OR IGNORE INTO alerts(uid,query,seen) VALUES(?,?,?)",uid,body.query,baseline());
      return {key:nextKey,message:"Alert saved in your library."};
    }
    if(kind.startsWith("alert-")){
      check(user,"Open your library first.");
      if(kind==="alert-read"){
        run("UPDATE alerts SET seen=? WHERE uid=? AND paused=0",baseline(),user.id);
      }else{
        const id=field("id",20);
        check(one("SELECT id FROM alerts WHERE uid=? AND id=?",user.id,id),"Alert unavailable.");
        if(kind==="alert-remove")run("DELETE FROM alerts WHERE uid=? AND id=?",user.id,id);
        else if(kind==="alert-pause")run("UPDATE alerts SET paused=1 WHERE uid=? AND id=?",user.id,id);
        else if(kind==="alert-resume")run("UPDATE alerts SET paused=0,seen=? WHERE uid=? AND id=? AND paused=1",baseline(),user.id,id);
        else throw new Invalid("Unknown alert action.");
      }
      return {message:"Library updated."};
    }
    if(kind==="profile"){
      check(user?.handle,"Sign in to list a profile.");
      const listed = body.listed==="on";
      run("UPDATE users SET about=?, listed=? WHERE id=?",listed?field("about",200):"",Number(listed),user.id);
      if(!listed){
        run("DELETE FROM marks WHERE target=?","member-"+user.id);
        run("UPDATE affiliations SET visible=0 WHERE uid=?",user.id);
      }
      return {message:"Profile updated."};
    }
    if(kind==="affiliation" || kind==="remove-affiliation"){
      check(user?.handle && site(target),"Sign in and select a campus.");
      if(kind==="remove-affiliation"){
        run("DELETE FROM affiliations WHERE uid=? AND site=?",user.id,target);
        return {message:"Affiliation removed."};
      }
      check(roles.includes(body.role),"Choose a relationship.");
      const visible = body.visible==="on";
      check(!visible || user.listed,"List your profile first to share a campus.");
      run("INSERT OR REPLACE INTO affiliations(uid,site,role,visible) VALUES(?,?,?,?)",
        user.id,target,body.role,Number(visible));
      return {message:"Campus saved."};
    }
    if(kind==="save" || kind==="follow") {
      const member = list().find(m=>"member-"+m.id===target);
      check(project(target) || (kind==="follow" && (person(target) || followedSite(target) || (member && member.id!==user?.id))),"This item is unavailable.");
      const uid=owner();
      if(body.on==="yes") run("INSERT OR IGNORE INTO marks(uid,kind,target,marked_at) VALUES(?,?,?,unixepoch())",uid,kind,target);
      else run("DELETE FROM marks WHERE uid=? AND kind=? AND target=?",uid,kind,target);
      return {key:nextKey, message:body.on==="yes"?(kind==="save"?"Saved to your library.":"Added to Following."):"Removed from your library."};
    }
    if(kind==="withdraw") {
      check(user && run("DELETE FROM requests WHERE uid=? AND id=? AND status='Pending review'",user.id,field("id",20)).changes,"Request no longer pending.");
      return {message:"Request withdrawn."};
    }
    const p = project(target);
    check((kind==="join" && p?.role) || (kind==="support" && (p || target==="impactarc")) || (["share","campus","nominate"].includes(kind) && !target),"This request is unavailable.");
    const title=["campus","share","nominate"].includes(kind)?field("title",120):p?.title || "ImpactArc";
    const message=kind==="campus"&&!body.message?.trim()?"":field("message",2000);
    const address=email();
    run("INSERT INTO requests(uid,kind,target,email,title,message) VALUES(?,?,?,?,?,?)",owner(),kind,target,address,title,message);
    return {key:nextKey, message:"Received for review. Track it in your library."};
  }
  return {db,state,act,rising};
}
