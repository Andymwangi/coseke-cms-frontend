import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';

const Table = () => {
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(5);
  const { authState } = useContext(AuthContext);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/users/all`,
          {
            headers: {
              'x-auth-token': authState.token,
            },
          }
        );
        setUsers(response.data);
      } catch (error) {
        if (error.response) {
          toast.error(`Error: ${error.response.data.message}`);
        } else {
          toast.error('An unexpected error occurred ⛔⛔');
        }
      }
    };

    fetchUsers();
  }, [authState.token]);

  // Get current users
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left dark:text-indigo-500">
        <thead className="text-xs text-indigo-950 dark:text-slate-400 uppercase bg-gray-50 dark:bg-slate-900/50">
          <tr>
            <th scope="col" className="py-3 px-6">
              First Name
            </th>
            <th scope="col" className="py-3 px-6">
              Last Name
            </th>
            <th scope="col" className="py-3 px-6">
              Email
            </th>
          </tr>
        </thead>
        <tbody className="text-indigo-950 dark:text-slate-400">
          {currentUsers.map((user) => (
            <tr key={user._id} className="bg-white dark:bg-slate-900/50 border-b">
              <td className="py-4 px-6">{user.firstname}</td>
              <td className="py-4 px-6">{user.lastname}</td>
              <td className="py-4 px-6">{user.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 flex justify-center">
        {Array.from({ length: Math.ceil(users.length / usersPerPage) }, (_, index) => (
          <button
            key={index + 1}
            onClick={() => paginate(index + 1)}
            className={`px-2 mx-1 border rounded-full ${currentPage === index + 1 ? 'bg-black text-white' : 'bg-gray-200 text-red-500'}`}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Table;
