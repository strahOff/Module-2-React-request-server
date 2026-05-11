import "./App.css";
import { useState } from "react";
import { useEffect } from "react";

function App() {
  const [todo, setTodo] = useState({});
  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/todos/1")
      .then((response) => response.json())
      .then((todo) => {
        setTodo(todo);
        console.log(todo);
      });
  }, []);

  return (
    <>
      <div className="container">
        {todo.id}. {todo.title}
      </div>
    </>
  );
}

export default App;
