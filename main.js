const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const app = express();
const port = 3000;

//Middleware

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log("Middleware executed");
  req.user = { name: "John Doe", age: 30, rules: ["admin"] };
  next();
});

app.use((req, res, next) => {
  if (req.user) {
    console.log(`User: ${req.user.name}, Age: ${req.user.age}`);
  }
  if (!req.user.rules.includes("admin")) {
    console.log("unauthorized access");
    return res.status(403).send("Unauthorized access");
  }
  next();
});

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/todo", (req, res) => {
  if (req.query.search) {
    const todos = require("./todos.json");
    const searchTerm = req.query.search.toLowerCase();
    const filteredTodos = todos.filter((todo) =>
      todo.title.toLowerCase().includes(searchTerm)
    );
    return res.json(filteredTodos);
  }

  res.sendFile(path.join(__dirname, "todos.json"));
});

app.get("/todo/:id", (req, res) => {
  const todos = require("./todos.json");
  const todoId = parseInt(req.params.id, 10);
  const todo = todos.find((t) => t.id === todoId);

  if (!todo) {
    return res.status(404).send("Todo not found");
  }

  res.json(todo);
});

app.post("/todo", (req, res) => {
  const todos = require("./todos.json");
  const newTodo = {
    id: todos.length + 1,
    title: req.body.title,
    completed: false,
  };
  todos.push(newTodo);
  require("fs").writeFileSync("./todos.json", JSON.stringify(todos, null, 2));
  res.status(201).json(newTodo);
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
