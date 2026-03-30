import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";


interface Assignment {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "new" | "doing" | "done";
  assignedTo: string | null;
  timestamp: number;
}

interface Member {
  id: string;
  name: string;
  category: string;
}

interface Data {
  members: Member[];
  assignments: Assignment[];
}




const app = express();
app.use(cors());
app.use(express.json());

const filePath = path.join(__dirname, "data.json");

function readData(): Data {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function writeData(data: Data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}


app.get("/data", (req, res) => {
  res.json(readData());
});






app.post("/members", (req, res) => {
  const data = readData();

  const newMember = {
    id: Date.now().toString(),
    name: req.body.name,
    category: req.body.category,
  };

  const { name, category } = req.body as {
  name: string;
  category: string;
};

  res.json(newMember);
});







app.post("/assignments", (req, res) => {
  const data = readData();
  const newAssignment: Assignment = {
    id: Date.now().toString(),
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    status: "new",
    assignedTo: null,
    timestamp: Date.now(),
  };
  data.assignments.push(newAssignment);
  writeData(data);
  res.json(newAssignment);
});



app.put("/assignments/:id", (req, res) => {
  const data = readData();

  // Fixing buildscript issue 



 const assignment = data.assignments.find(
  (a: Assignment) => a.id === req.params.id
);

  if (!assignment) {
    return res.status(404).json({ error: "Assignment not found" });
  }

  const { status, assignedTo } = req.body as {
  status?: "new" | "doing" | "done";
  assignedTo?: string;
};

  // Fixing buildscript issue
  if (assignedTo) {
    const member = data.members.find(
      (m: Member) => m.name === assignedTo
    );

    if (!member) {
      return res.status(400).json({ error: "Member not found" });
    }

    if (member.category !== assignment.category) {
      return res.status(400).json({ error: "Category mismatch" });
    }

    assignment.assignedTo = assignedTo;
    assignment.status = "doing";
  }

  
  if (status) {
    assignment.status = status;
     assignment.timestamp = Date.now(); // Timestamp update on status change
  }

  writeData(data);
  res.json(assignment);
});




app.delete("/assignments/:id", (req, res) => {
  const data = readData();
  data.assignments = data.assignments.filter(
    (a: any) => a.id !== req.params.id
  );
  writeData(data);
  res.json({ message: "Deleted" });
});

app.listen(3000, () => console.log("Server running on port 3000"));