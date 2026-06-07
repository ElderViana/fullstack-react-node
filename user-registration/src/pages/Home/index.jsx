import { useEffect, useState, useRef } from "react";
import "./style.css";
import { FaRegTrashAlt, FaEdit } from "react-icons/fa";
import api from "../../services/api";

function Home() {
  const [users, setUsers] = useState([]);

  const [editingUserId, setEditingUserId] = useState(null);

  const inputName = useRef();
  const inputEmail = useRef();
  const inputAddress = useRef();
  const inputAge = useRef();

  // 1. Busca os usuários do banco
  async function getUsers() {
    try {
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    }
  }

  function clearForm() {
    inputName.current.value = "";
    inputEmail.current.value = "";
    inputAddress.current.value = "";
    inputAge.current.value = "";
    setEditingUserId(null);
  }

  function handleEditClick(user) {
    setEditingUserId(user.id);

    inputName.current.value = user.name;
    inputEmail.current.value = user.email;
    inputAddress.current.value = user.address;
    inputAge.current.value = user.age;
  }

  async function saveUser() {
    try {
      const userData = {
        name: inputName.current.value,
        email: inputEmail.current.value,
        address: inputAddress.current.value,
        age: Number(inputAge.current.value),
      };

      if (editingUserId) {
        await api.put(`/users/${editingUserId}`, userData);
      } else {
        await api.post("/users", userData);
      }

      getUsers();
      clearForm();
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
    }
  }

  async function deleteUser(id) {
    try {
      await api.delete(`/users/${id}`);
      getUsers();
    } catch (error) {
      console.error("Erro ao deletar usuário:", error);
    }
  }

  useEffect(() => {
    getUsers();
  }, []);

  return (
    <div className="container">
      <form>
        <h1>{editingUserId ? "Edit User" : "User Registration"}</h1>

        <input placeholder="Name" name="name" type="text" ref={inputName} />
        <input placeholder="Email" name="email" type="email" ref={inputEmail} />
        <input
          placeholder="Address"
          name="address"
          type="text"
          ref={inputAddress}
        />
        <input placeholder="Age" name="age" type="number" ref={inputAge} />

        <button type="button" onClick={saveUser}>
          {editingUserId ? "Save Changes" : "Register"}
        </button>

        {editingUserId && (
          <button
            type="button"
            onClick={clearForm}
            style={{ backgroundColor: "#999", marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </form>

      {users.map((user) => (
        <div key={user.id} className="card">
          <div>
            <p>
              Name: <span>{user.name}</span>{" "}
            </p>
            <p>
              Email: <span>{user.email}</span>
            </p>
            <p>
              Address: <span>{user.address}</span>
            </p>
            <p>
              Age: <span>{user.age}</span>
            </p>
          </div>

          <div
            className="action-buttons"
            style={{ display: "flex", gap: "10px" }}
          >
            <button type="button" onClick={() => handleEditClick(user)}>
              <FaEdit size="2em" color="#007bff" />
            </button>

            <button type="button" onClick={() => deleteUser(user.id)}>
              <FaRegTrashAlt size="2em" color="#dc3545" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Home;
