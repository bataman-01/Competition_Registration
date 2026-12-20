
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// PARTICIPANT SCHEMA
const participantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Participant name is required"],
    trim: true,
    minlength: 2,
    maxlength: 60
  },

  rollNo: {
    type: String,
    required: [true, "Roll number is required"],
    trim: true,
    unique: true
  },

  course: {
    type: String,
    required: [true, "Course is required"],
    trim: true
  },

  address: {
    type: String,
    required: [true, "Address is required"],
    trim: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const Participant = mongoose.model("Participant", participantSchema);


// GET ALL PARTICIPANTS
app.get("/api/participants", async (req, res) => {
  try {
    const participants = await Participant.find().sort({ createdAt: -1 });
    res.json(participants);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch participants." });
  }
});


// ADD PARTICIPANT
app.post("/api/participants", async (req, res) => {
  try {
    const { name, rollNo, course, address } = req.body;

    const participant = await Participant.create({
      name,
      rollNo,
      course,
      address
    });

    res.status(201).json(participant);

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This roll number is already registered."
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    res.status(500).json({
      message: "Could not add participant."
    });
  }
});


// UPDATE PARTICIPANT
app.put("/api/participants/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid participant ID."
      });
    }

    const { name, rollNo, course, address } = req.body;

    const updatedParticipant = await Participant.findByIdAndUpdate(
      id,
      {
        name,
        rollNo,
        course,
        address,
        updatedAt: new Date()
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedParticipant) {
      return res.status(404).json({
        message: "Participant not found."
      });
    }

    res.json({
      message: "Participant updated successfully.",
      participant: updatedParticipant
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This roll number is already registered."
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    res.status(500).json({
      message: "Could not update participant."
    });
  }
});


// DELETE PARTICIPANT
app.delete("/api/participants/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid participant ID."
      });
    }

    const participant = await Participant.findByIdAndDelete(req.params.id);

    if (!participant) {
      return res.status(404).json({
        message: "Participant not found."
      });
    }

    res.json({
      message: "Participant deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      message: "Could not delete participant."
    });
  }
});


// START SERVER
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
