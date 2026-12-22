import {openStore} from "./store.js";
const {db}=openStore();
const [id,status]=process.argv.slice(2);
if(id==="newsletter"){
  console.table(db.prepare("SELECT * FROM newsletter").all());
}else if(id==="remove-email" && status){
  db.prepare("DELETE FROM newsletter WHERE email=?").run(status.toLowerCase());
}else if(id){
  if(!["Reviewed","Closed","Accepted","Declined"].includes(status)) throw Error("Use Reviewed, Closed, Accepted or Declined.");
  console.log(db.prepare("UPDATE requests SET status=? WHERE id=?").run(status,id));
}else{
  console.table(db.prepare("SELECT * FROM requests ORDER BY id DESC").all());
}
db.close();
