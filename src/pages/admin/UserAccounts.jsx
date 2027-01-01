import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const UserAccounts = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [roles, setRoles] = useState({});
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [workingUid, setWorkingUid] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/admin/pending-users")
      .then((users) => {
        if (!active) return;
        setPendingUsers(users);
        setRoles(
          Object.fromEntries(
            users.map((user) => [user.uid, user.requestedRole ?? "manager"]),
          ),
        );
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const reviewUser = async (uid, decision) => {
    setWorkingUid(uid);
    setError("");
    try {
      await apiRequest(
        decision === "approve"
          ? `/admin/users/${encodeURIComponent(uid)}/approve`
          : `/admin/users/${encodeURIComponent(uid)}/reject`,
        {
          method: "POST",
          ...(decision === "approve"
            ? { body: JSON.stringify({ role: roles[uid] }) }
            : {}),
        },
      );
      setPendingUsers((users) => users.filter((user) => user.uid !== uid));
    } catch (reviewError) {
      setError(reviewError.message);
    } finally {
      setWorkingUid("");
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Signup requests</h1>
      <p className="text-gray-500 mb-6">
        Review each request and assign an approved role.
      </p>
      {error && (
        <p className="mb-4 text-red-700" role="alert">
          {error}
        </p>
      )}
      {isLoading && <p role="status">Loading signup requests...</p>}
      {!isLoading && !pendingUsers.length && !error && (
        <p role="status">There are no signup requests waiting for review.</p>
      )}
      {pendingUsers.length > 0 && (
        <div className="overflow-x-auto border bg-white">
          <table className="w-full min-w-170 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Requested role</th>
                <th className="p-4 font-medium">Assign role</th>
                <th className="p-4 font-medium">Review</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {pendingUsers.map((user) => (
                <tr className="border-b" key={user.uid}>
                  <td className="p-4 font-medium">{user.name}</td>
                  <td className="p-4 text-gray-600">{user.email}</td>
                  <td className="p-4 capitalize">
                    {user.requestedRole?.replaceAll("_", " ")}
                  </td>
                  <td className="p-4">
                    <select
                      aria-label={`Role for ${user.email}`}
                      value={roles[user.uid] ?? "manager"}
                      onChange={(event) =>
                        setRoles((current) => ({
                          ...current,
                          [user.uid]: event.target.value,
                        }))
                      }
                      className="border border-gray-300 rounded p-2"
                    >
                      <option value="manager">Manager</option>
                      <option value="data_entry">Data Entry</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={workingUid === user.uid}
                        onClick={() => reviewUser(user.uid, "approve")}
                        className="px-3 py-2 bg-[#1b4332] text-white rounded disabled:opacity-60"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={workingUid === user.uid}
                        onClick={() => reviewUser(user.uid, "reject")}
                        className="px-3 py-2 border border-gray-300 rounded disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserAccounts;
