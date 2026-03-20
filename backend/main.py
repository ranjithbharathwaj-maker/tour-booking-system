from fastapi import FastAPI
from pymongo import MongoClient
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

client = MongoClient("mongodb://localhost:27017")
db = client["tour_db"]

@app.get("/")
def home():
    return {"message": "Tour Booking API Running"}

@app.get("/test-db")
def test_db():
    db.test.insert_one({"name": "Ranjith"})
    return {"message": "Data inserted"}

@app.post("/add-tour")
def add_tour(tour: dict):
    db.tours.insert_one(tour)
    return {"message": "Tour added successfully"}

@app.get("/tours")
def get_tours():
    tours = list(db.tours.find({}, {"_id": 0}))
    return tours

@app.post("/book")
def book_tour(data: dict):
    tour = db.tours.find_one({"title": data["tour_title"]})

    if not tour:
        return {"error": "Tour not found"}

    if tour["available_seats"] <= 0:
        return {"error": "No seats available"}

    # Reduce seat
    db.tours.update_one(
        {"title": data["tour_title"]},
        {"$inc": {"available_seats": -1}}
    )

    # Add booking
    db.bookings.insert_one({
        "user_name": data["user_name"],
        "tour_title": data["tour_title"],
        "date": data["date"],
        "status": "Booked"
    })

    return {"message": "Booking successful"}

@app.get("/bookings")
def get_bookings():
    bookings = list(db.bookings.find({}, {"_id": 0}))
    return bookings

@app.post("/login")
def login(data: dict):
    user = db.users.find_one({
        "username": data["username"],
        "password": data["password"]
    })

    if not user:
        return {"error": "Invalid credentials"}

    return {
        "message": "Login successful",
        "username": user["username"],
        "role": user["role"]
    }

@app.delete("/delete-tour/{title}")
def delete_tour(title: str):
    result = db.tours.delete_one({"title": title})

    if result.deleted_count == 0:
        return {"error": "Tour not found"}

    return {"message": "Tour deleted"}

@app.post("/cancel")
def cancel_booking(data: dict):

    booking = db.bookings.find_one({
        "user_name": data["user_name"],
        "tour_title": data["tour_title"],
        "status": "Booked"
    })

    if not booking:
        return {"error": "Active booking not found"}

    # Cancel booking
    db.bookings.update_one(
        {"_id": booking["_id"]},
        {"$set": {"status": "Cancelled"}}
    )

    # Restore seat
    db.tours.update_one(
        {"title": data["tour_title"]},
        {"$inc": {"available_seats": 1}}
    )

    return {"message": "Cancelled successfully"}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)