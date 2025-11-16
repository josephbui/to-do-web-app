
import React, { useEffect, useState } from 'react';
import './App.css';

const API_BASE = 'http://localhost:4000/api';
const USER_ID = 1; // TODO: Replace with real user auth


function App() {
  const [lists, setLists] = useState([]);
  const [selectedList, setSelectedList] = useState(null);
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [newListName, setNewListName] = useState('');

  useEffect(() => {
    fetchLists();
  }, []);

  useEffect(() => {
    if (selectedList) fetchTodos(selectedList.id);
    else setTodos([]);
  }, [selectedList]);

  // Fetch all lists for the user
  const fetchLists = async () => {
    const res = await fetch(`${API_BASE}/users/${USER_ID}/lists`);
    const data = await res.json();
    setLists(data);
    if (data.length > 0) setSelectedList(data[0]);
  };

  // Fetch todos for the selected list
  const fetchTodos = async (listId) => {
    const res = await fetch(`${API_BASE}/todos?list_id=${listId}`);
    const data = await res.json();
    setTodos(data);
  };

  // Create a new list
  const createList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const res = await fetch(`${API_BASE}/lists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newListName, owner_id: USER_ID })
    });
    const list = await res.json();
    setLists([...lists, list]);
    setNewListName('');
    setSelectedList(list);
  };

  // Add a new todo to the selected list
  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim() || !selectedList) return;
    const res = await fetch(`${API_BASE}/lists/${selectedList.id}/todos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: newTodo, user_id: USER_ID })
        });
        const todo = await res.json();
        setTodos([...todos, todo]);
        setNewTodo('');
      };

      // Delete a todo from the selected list
      const deleteTodo = async (todoId) => {
        if (!selectedList) return;
        await fetch(`${API_BASE}/lists/${selectedList.id}/todos/${todoId}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: USER_ID })
        });
        setTodos(todos.filter(todo => todo.id !== todoId));
      };

      return (
        <div className="App">
          <h1>To-Do Lists</h1>
          <div>
            <form onSubmit={createList} style={{ marginBottom: 16 }}>
              <input
                value={newListName}
                onChange={e => setNewListName(e.target.value)}
                placeholder="New list name"
              />
              <button type="submit">Create List</button>
            </form>
            <div>
              <strong>Your Lists:</strong>
              <ul>
                {lists.map(list => (
                  <li key={list.id}>
                    <button onClick={() => setSelectedList(list)} style={{ fontWeight: selectedList?.id === list.id ? 'bold' : 'normal' }}>
                      {list.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {selectedList && (
            <div>
              <h2>List: {selectedList.name}</h2>
              <form onSubmit={addTodo}>
                <input
                  value={newTodo}
                  onChange={e => setNewTodo(e.target.value)}
                  placeholder="Add a new to-do"
                />
                <button type="submit">Add</button>
              </form>
              <ul>
                {todos.map(todo => (
                  <li key={todo.id}>
                    {todo.text}
                    <button onClick={() => deleteTodo(todo.id)} style={{ marginLeft: 8 }}>Delete</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    export default App;
