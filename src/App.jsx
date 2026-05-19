import "./App.css";
import { useState } from "react";
import { useEffect } from "react";
import { Routes, Route, NavLink, useParams, useNavigate } from "react-router";

// npx json-server@0.17.4 --watch src/db.json

function TodosList({ todos, loader, requestAddTodo }) {
  const [isSorted, setIsSorted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddedTodo, setIsAddedTodo] = useState(false);
  const [newTodoText, setNewTodoText] = useState("");

  const sortedTodos = isSorted
    ? [...todos].sort((a, b) => a.title.localeCompare(b.title))
    : todos;

  const filteredTodos =
    sortedTodos.length > 0
      ? sortedTodos.filter((todo) =>
          todo.title.toLowerCase().startsWith(searchQuery.toLowerCase()),
        )
      : [];

  return (
    <>
      <div className="content">
        <div>
          <button
            className="button"
            onClick={() => setIsAddedTodo(!isAddedTodo)}
          >
            Добавить задачу
          </button>
        </div>
        {isAddedTodo ? (
          <>
            <input
              value={newTodoText}
              onChange={(e) => {
                setNewTodoText(e.target.value);
              }}
            />
            <button
              onClick={() => {
                requestAddTodo(newTodoText);
                setIsAddedTodo(!isAddedTodo);
              }}
            >
              Добавить
            </button>
            <button
              onClick={() => {
                setIsAddedTodo(!isAddedTodo);
              }}
            >
              Отменить
            </button>{" "}
          </>
        ) : null}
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
          <input
            type="text"
            placeholder="Поиск по задачам..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {loader ? (
          <span>ЗАГРУЗКА</span>
        ) : (
          filteredTodos.map((todo) => (
            <div key={todo.id}>
              <NavLink to={`/task/${todo.id}`}>
                {todo.id}. {todo.title}
              </NavLink>
            </div>
          ))
        )}
      </div>
    </>
  );
}

const TaskDetails = ({
  todos,
  requestUpdateTodo,
  removeTodo,
  isEditing,
  toggleFlagEditor,
}) => {
  const { id } = useParams();
  const [todo, setTodo] = useState(
    todos.find((todo) => todo.id === parseInt(id)),
  );

  const navigate = useNavigate();

  return (
    <>
      {isEditing ? (
        <div>
          <h2>Задача {todo.id}</h2>
          <input
            value={todo.title}
            onChange={(e) => {
              setTodo((prevTodo) => ({
                ...prevTodo,
                title: e.target.value,
              }));
            }}
          />
          <button
            onClick={() => {
              requestUpdateTodo(todo);
              toggleFlagEditor();
            }}
          >
            Сохранить
          </button>
          <button onClick={toggleFlagEditor}>Отменить</button>
        </div>
      ) : todo ? (
        <>
          <div>
            <h2>Задача {todo.id}</h2>
            <p>{todo.title}</p>
          </div>
          <div className="button-container">
            <button className="button" onClick={() => removeTodo(id)}>
              Удалить задачу
            </button>
            <button className="button" onClick={toggleFlagEditor}>
              Обновить задачу
            </button>
          </div>
        </>
      ) : (
        <div>Задача не найдена</div>
      )}

      <div className="button-back-container">
        <button className="back-button" onClick={() => navigate(-1)}>
          Назад
        </button>
      </div>
    </>
  );
};

const NotFound = () => <>404</>;

const App = () => {
  const [todos, setTodo] = useState({});
  const [loader, setLoader] = useState(true);
  const [refreshTodos, setRefreshTodos] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const toggleFlagEditor = () => {
    setIsEditing(!isEditing);
  };

  useEffect(() => {
    fetch("http://localhost:3000/todos")
      .then((response) => response.json())
      .then((todos) => {
        setTodo(todos);
        setLoader(false);
      });
  }, [refreshTodos]);

  const requestAddTodo = (title) => {
    fetch("http://localhost:3000/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json;charset=utf-8" },
      body: JSON.stringify({
        title: title,
        completed: false,
      }),
    })
      .then((rawResponse) => rawResponse.json())
      .then((response) => {
        console.log("Добавлена задача, ответ сервера:", response);
        setRefreshTodos(!refreshTodos);
      });
  };

  const requestUpdateTodo = (todo) => {
    fetch(`http://localhost:3000/todos/${todo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json;charset=utf-8" },
      body: JSON.stringify({
        id: todo.id,
        title: todo.title,
      }),
    })
      .then((rawResponse) => rawResponse.json())
      .then((response) => {
        console.log(
          `Задача с id - ${todo.id} обновлена, ответ сервера:`,
          response,
        );

        setRefreshTodos(!refreshTodos);
      });
  };

  const removeTodo = (id) => {
    fetch(`http://localhost:3000/todos/${id}`, { method: "DELETE" })
      .then((rawResponse) => rawResponse.json())
      .then((response) =>
        console.log(
          `Задача с id = ${id} удалена, ответ от сервера получен: `,
          response,
        ),
      )
      .finally(() => {
        setRefreshTodos(!refreshTodos);
        navigate(-1);
      });
  };
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <TodosList
              todos={todos}
              loader={loader}
              requestAddTodo={requestAddTodo}
            />
          }
        />
        <Route
          path="/task/:id"
          element={
            <TaskDetails
              todos={todos}
              removeTodo={removeTodo}
              requestUpdateTodo={requestUpdateTodo}
              isEditing={isEditing}
              toggleFlagEditor={toggleFlagEditor}
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
