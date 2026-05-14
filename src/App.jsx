import "./App.css";
import { useState } from "react";
import { useEffect } from "react";

function App() {
  const [todos, setTodo] = useState({});
  const [loader, setLoader] = useState(true);
  const [refreshTodos, setRefreshTodos] = useState(false);
  const [isSorted, setIsSorted] = useState(false);

  useEffect(() => {
    fetch("http://localhost:3000/todos")
      .then((response) => response.json())
      .then((todos) => {
        setTodo(todos);
        console.log(todos);
        setLoader(false);
      });
  }, [refreshTodos]);

  const requestAddTodo = () => {
    fetch("http://localhost:3000/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json;charset=utf-8" },
      body: JSON.stringify({
        title: "postirat' noski",
      }),
    })
      .then((rawResponse) => rawResponse.json())
      .then((response) => {
        console.log("Добавлена задача, ответ сервера:", response);
        setRefreshTodos(!refreshTodos);
      });
  };

  const requestUpdateTodo2 = () => {
    fetch("http://localhost:3000/todos/2", {
      method: "PUT",
      headers: { "Content-Type": "application/json;charset=utf-8" },
      body: JSON.stringify({
        id: 2,
        title: "ne zabit' pokushat'",
      }),
    })
      .then((rawResponse) => rawResponse.json())
      .then((response) => {
        console.log("Задача обновлена, ответ сервера:", response);
        setRefreshTodos(!refreshTodos);
      });
  };

  const removeTodo3 = () => {
    fetch("http://localhost:3000/todos/3", { method: "DELETE" })
      .then((rawResponse) => rawResponse.json())
      .then((response) =>
        console.log(
          "Задача с id = 3 удалена, ответ от сервера получен: ",
          response,
        ),
      )
      .finally(() => {
        setRefreshTodos(!refreshTodos);
      });
  };

  const sortedTodos = isSorted
    ? [...todos].sort((a, b) => a.title.localeCompare(b.title))
    : todos;

  return (
    <>
      <div className="container">
        {loader ? (
          <span>ЗАГРУЗКА</span>
        ) : (
          sortedTodos.map((todo) => (
            <div key={todo.id}>
              {todo.id}. {todo.title}
            </div>
          ))
        )}
      </div>
      <button onClick={removeTodo3}>Удалить задачу 3</button>
      <button onClick={requestUpdateTodo2}>Обновить задачу 2</button>
      <button onClick={requestAddTodo}>Добавить задачу</button>
      <div className="checkbox">
        <input
          type="checkbox"
          name="check1"
          id="check1"
          onChange={() => setIsSorted(!isSorted)}
        />
        <label htmlFor="check1" className="checkbox__label">
          Отсортировать по алфавиту
        </label>
      </div>
    </>
  );
}

export default App;
