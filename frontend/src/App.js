/*import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [tours, setTours] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showBookings, setShowBookings] = useState(false);

  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");

  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState("");

  const [popup, setPopup] = useState({ show: false, text: "", type: "" });

  const [newTour, setNewTour] = useState({
  title: "",
  location: "",
  price: "",
  seats: "",
  image: ""
  });

  const [confirmBox, setConfirmBox] = useState({
  show: false,
  title: ""
  });

  useEffect(() => {
    if (loggedIn) fetchTours();
  }, [loggedIn]);

  function showPopup(message, type="success") {
    setPopup({ show: true, text: message, type });
    setTimeout(() => setPopup({ show: false, text: "", type: "" }), 3000);
  }

  function loginUser() {
    fetch("http://127.0.0.1:8000/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ username: user, password })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) showPopup(data.error, "error");
      else {
        setLoggedIn(true);
        setRole(data.role);
        showPopup("Welcome " + data.username);
      }
    });
  }

  function addTour() {
  fetch("http://127.0.0.1:8000/add-tour", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      title: newTour.title,
      location: newTour.location,
      price: Number(newTour.price),
      available_seats: Number(newTour.seats),
      image: newTour.image
    })
  })
  .then(res => res.json())
  .then(data => {
    showPopup(data.message || data.error);
    fetchTours();
  });
  }

  function deleteTour(title) {
  setConfirmBox({ show: true, title });
  }

  function confirmDelete() {
  fetch(`http://127.0.0.1:8000/delete-tour/${confirmBox.title}`, {
    method: "DELETE"
  })
  .then(res => res.json())
  .then(data => {
    showPopup(data.message || data.error);
    fetchTours();
    setConfirmBox({ show: false, title: "" });
  });
  }

  function cancelDelete() {
    setConfirmBox({ show: false, title: "" });
  }

  function fetchTours() {
    fetch("http://127.0.0.1:8000/tours")
      .then(res => res.json())
      .then(data => setTours(data));
  }

  function fetchBookings() {
    fetch("http://127.0.0.1:8000/bookings")
      .then(res => res.json())
      .then(data => setBookings(data));
  }

  function bookTour(title) {
    fetch("http://127.0.0.1:8000/book", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        user_name: user,
        tour_title: title,
        date: "2026-04-01"
      })
    })
    .then(res => res.json())
    .then(data => {
      showPopup(data.message || data.error, data.error ? "error" : "success");
      fetchTours();
    });
  }

  function cancelBooking(title) {
    fetch("http://127.0.0.1:8000/cancel", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        user_name: user,
        tour_title: title
      })
    })
    .then(res => res.json())
    .then(data => {
      showPopup(data.message || data.error, data.error ? "error" : "success");
      fetchBookings();
      fetchTours();
    });
  }

  if (!loggedIn) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px" }}>
        <h2>Login</h2>

        <input placeholder="Username" onChange={(e)=>setUser(e.target.value)} />
        <input type="password" placeholder="Password" onChange={(e)=>setPassword(e.target.value)} />

        <br /><br />
        <button className="button" onClick={loginUser}>Login</button>

        {popup.show && <div className={`popup ${popup.type}`}>{popup.text}</div>}
      </div>
    );
  }

  return (
  <div>
    {confirmBox.show && (
      <div className="modal-overlay">
        <div className="modal">
          <h3>Confirm Delete</h3>
          <p>Are you sure you want to delete this tour?</p>

          <button className="button" onClick={confirmDelete}>
            Yes, Delete
          </button>

          <button className="button cancel" onClick={cancelDelete}>
            Cancel
          </button>
        </div>
      </div>
    )}
    <h1 style={{ textAlign: "center" }}>🌍 Tour Booking System</h1>

    {popup.show && (
      <div className={`popup ${popup.type}`}>
        {popup.text}
      </div>
    )}

    <div className="navbar">
      <button onClick={() => { setShowBookings(false); fetchTours(); }}>
        Tours
      </button>

      {role === "user" && (
        <button onClick={() => { setShowBookings(true); fetchBookings(); }}>
          My Bookings
        </button>
      )}

      <button onClick={() => setLoggedIn(false)}>
        Logout
      </button>
    </div>

    {role === "admin" && (
      <div style={{ textAlign: "center", margin: "20px" }}>
        <h3>Admin Panel</h3>

        <input placeholder="Title"
          onChange={(e)=>setNewTour({...newTour, title:e.target.value})} />

        <input placeholder="Location"
          onChange={(e)=>setNewTour({...newTour, location:e.target.value})} />

        <input placeholder="Price"
          onChange={(e)=>setNewTour({...newTour, price:e.target.value})} />

        <input placeholder="Seats"
          onChange={(e)=>setNewTour({...newTour, seats:e.target.value})} />

        <input placeholder="Image URL"
          onChange={(e)=>setNewTour({...newTour, image:e.target.value})} />

        <br /><br />
        <button className="button" onClick={addTour}>
          Add Tour
        </button>
      </div>
    )}

    {!showBookings ? (
      <div className="grid">
        {tours.map((t,i)=>(
          <div key={i} className="card">
            <img src={t.image} alt="" style={{ width:"100%", borderRadius:"10px" }} />

            <h3>{t.title}</h3>
            <p>{t.location}</p>
            <p>₹{t.price}</p>
            <p>Seats: {t.available_seats}</p>

            {role === "user" && (
              <button className="button" onClick={()=>bookTour(t.title)}>
                Book
              </button>
            )}

            {role === "admin" && (
              <button className="button cancel"
                onClick={() => deleteTour(t.title)}>
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    ) : (
      <div className="grid">
        {bookings.map((b,i)=>(
          <div key={i} className="card">
            <h3>{b.tour_title}</h3>
            <p>Status: {b.status}</p>

            {b.status==="Booked" && role==="user" && (
              <button className="button cancel"
                onClick={()=>cancelBooking(b.tour_title)}>
                Cancel
              </button>
            )}
          </div>
        ))}
      </div>
    )}

  </div>
);
  
}

export default App;*/

import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [tours, setTours] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showBookings, setShowBookings] = useState(false);

  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");

  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState("");

  const [popup, setPopup] = useState({ show: false, text: "", type: "" });

  const [confirmBox, setConfirmBox] = useState({ show: false, title: "" });

  const [newTour, setNewTour] = useState({
    title: "",
    location: "",
    price: "",
    seats: "",
    image: ""
  });

  useEffect(() => {
    if (loggedIn) fetchTours();
  }, [loggedIn]);

  function showPopup(msg, type="success") {
    setPopup({ show: true, text: msg, type });
    setTimeout(() => setPopup({ show: false, text: "", type: "" }), 3000);
  }

  function loginUser() {
    fetch("http://127.0.0.1:8000/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ username: user, password })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) showPopup(data.error, "error");
      else {
        setLoggedIn(true);
        setRole(data.role);
        showPopup("Welcome " + data.username);
      }
    });
  }

  function fetchTours() {
    fetch("http://127.0.0.1:8000/tours")
      .then(res => res.json())
      .then(setTours);
  }

  function fetchBookings() {
    fetch("http://127.0.0.1:8000/bookings")
      .then(res => res.json())
      .then(setBookings);
  }

  function bookTour(title) {
    fetch("http://127.0.0.1:8000/book", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ user_name: user, tour_title: title })
    })
    .then(res => res.json())
    .then(data => {
      showPopup(data.message || data.error);
      fetchTours();
    });
  }

  function cancelBooking(title) {
    fetch("http://127.0.0.1:8000/cancel", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ user_name: user, tour_title: title })
    })
    .then(res => res.json())
    .then(data => {
      showPopup(data.message || data.error);
      fetchTours();
      fetchBookings();
    });
  }

  function addTour() {
    fetch("http://127.0.0.1:8000/add-tour", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        title: newTour.title,
        location: newTour.location,
        price: Number(newTour.price),
        available_seats: Number(newTour.seats),
        image: newTour.image
      })
    })
    .then(res => res.json())
    .then(data => {
      showPopup(data.message || data.error);
      fetchTours();
    });
  }

  function deleteTour(title) {
    setConfirmBox({ show: true, title });
  }

  function confirmDelete() {
    fetch(`http://127.0.0.1:8000/delete-tour/${confirmBox.title}`, {
      method: "DELETE"
    })
    .then(res => res.json())
    .then(data => {
      showPopup(data.message || data.error);
      fetchTours();
      setConfirmBox({ show: false, title: "" });
    });
  }

  function cancelDelete() {
    setConfirmBox({ show: false, title: "" });
  }

  if (!loggedIn) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px" }}>
        <h2>Login</h2>
        <input placeholder="Username" onChange={(e)=>setUser(e.target.value)} />
        <input type="password" placeholder="Password" onChange={(e)=>setPassword(e.target.value)} />
        <br/><br/>
        <button className="button" onClick={loginUser}>Login</button>

        {popup.show && <div className={`popup ${popup.type}`}>{popup.text}</div>}
      </div>
    );
  }

  return (
    <div>

      {/* MODAL */}
      {confirmBox.show && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this tour?</p>
            <button className="button" onClick={confirmDelete}>Yes, Delete</button>
            <button className="button cancel" onClick={cancelDelete}>Cancel</button>
          </div>
        </div>
      )}

      {/* POPUP */}
      {popup.show && <div className={`popup ${popup.type}`}>{popup.text}</div>}

      <h1 style={{ textAlign: "center" }}>🌍 Tour Booking System</h1>

      <div className="navbar">
        <button onClick={()=>{setShowBookings(false); fetchTours();}}>Tours</button>

        {role==="user" && (
          <button onClick={()=>{setShowBookings(true); fetchBookings();}}>
            My Bookings
          </button>
        )}

        <button onClick={()=>setLoggedIn(false)}>Logout</button>
      </div>

      {/* ADMIN PANEL */}
      {role==="admin" && (
        <div style={{ textAlign:"center", margin:"20px" }}>
          <h3>Admin Panel</h3>

          <input placeholder="Title" onChange={(e)=>setNewTour({...newTour, title:e.target.value})}/>
          <input placeholder="Location" onChange={(e)=>setNewTour({...newTour, location:e.target.value})}/>
          <input placeholder="Price" onChange={(e)=>setNewTour({...newTour, price:e.target.value})}/>
          <input placeholder="Seats" onChange={(e)=>setNewTour({...newTour, seats:e.target.value})}/>
          <input placeholder="Image URL" onChange={(e)=>setNewTour({...newTour, image:e.target.value})}/>

          <br/><br/>
          <button className="button" onClick={addTour}>Add Tour</button>
        </div>
      )}

      {/* CONTENT */}
      {!showBookings ? (
        <div className="grid">
          {tours.map((t,i)=>(
            <div key={i} className="card">
              <img src={t.image} alt="" style={{ width:"100%", borderRadius:"10px" }} />
              <h3>{t.title}</h3>
              <p>{t.location}</p>
              <p>₹{t.price}</p>
              <p>Seats: {t.available_seats}</p>

              {role==="user" && (
                <button className="button" onClick={()=>bookTour(t.title)}>Book</button>
              )}

              {role==="admin" && (
                <button className="button cancel" onClick={()=>deleteTour(t.title)}>Delete</button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid">
          {bookings.map((b,i)=>(
            <div key={i} className="card">
              <h3>{b.tour_title}</h3>
              <p>Status: {b.status}</p>

              {b.status==="Booked" && (
                <button className="button cancel" onClick={()=>cancelBooking(b.tour_title)}>
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default App;