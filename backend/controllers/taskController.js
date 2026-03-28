import Task from "../models/Task.js";

// manager creates task
export const createTask = async (req, res) => {
  try {
    const task = await Task.create({
      ...req.body,
      assignedBy: req.user.id
    });

    res.json(task);
  } catch (err) {
    res.status(500).json({ msg: "task error" });
  }
};

// get tasks
export const getTasks = async (req, res) => {
  try {
    let tasks;

    if (req.user.role === "admin") {
      tasks = await Task.find().populate("assignedTo assignedBy");
    } else if (req.user.role === "manager") {
      tasks = await Task.find({ assignedBy: req.user.id });
    } else {
      tasks = await Task.find({ assignedTo: req.user.id });
    }

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ msg: "error fetching tasks" });
  }
};

// update task status
export const updateTask = async (req, res) => {
  try {
    const { status } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json(task);
  } catch (err) {
    res.status(500).json({ msg: "error updating task" });
  }
};