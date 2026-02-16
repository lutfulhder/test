import { Router, Request, Response } from "express";
import { z } from "zod";
import { User } from "../models/User";
import { Activity } from "../models/Activity";
import { validate } from "../middleware/validate";

const router = Router();

// ─── Schemas ────────────────────────────────────────────────────
const createUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  role: z.enum(["admin", "manager", "user"]).default("user"),
  department: z.string().min(1).max(50),
  status: z.enum(["active", "inactive", "pending"]).default("pending"),
  trainingScore: z.number().min(0).max(100).default(0),
});

const updateUserSchema = createUserSchema.partial();

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  status: z.enum(["active", "inactive", "pending", ""]).optional(),
  role: z.enum(["admin", "manager", "user", ""]).optional(),
  department: z.string().optional(),
  search: z.string().optional(),
  sort: z.string().default("-createdAt"),
});

// ─── GET /users — list with filters & pagination ────────────────
router.get("/", async (req: Request, res: Response) => {
  try {
    const q = querySchema.parse(req.query);
    const filter: Record<string, any> = {};

    if (q.status) filter.status = q.status;
    if (q.role) filter.role = q.role;
    if (q.department) filter.department = q.department;
    if (q.search) {
      filter.$or = [
        { name: { $regex: q.search, $options: "i" } },
        { email: { $regex: q.search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort(q.sort)
        .skip((q.page - 1) * q.limit)
        .limit(q.limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      data: users,
      meta: {
        total,
        page: q.page,
        limit: q.limit,
        totalPages: Math.ceil(total / q.limit),
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query", details: err.errors });
      return;
    }
    throw err;
  }
});

// ─── GET /users/stats — aggregate dashboard stats ───────────────
router.get("/stats", async (_req: Request, res: Response) => {
  const [total, active, byRole, byDepartment, avgScore] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: "active" }),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    User.aggregate([
      { $group: { _id: "$department", count: { $sum: 1 }, avgScore: { $avg: "$trainingScore" } } },
      { $sort: { avgScore: -1 } },
    ]),
    User.aggregate([{ $group: { _id: null, avg: { $avg: "$trainingScore" } } }]),
  ]);

  res.json({
    total,
    active,
    inactive: total - active,
    avgTrainingScore: Math.round(avgScore[0]?.avg || 0),
    byRole: Object.fromEntries(byRole.map((r) => [r._id, r.count])),
    byDepartment: byDepartment.map((d) => ({
      department: d._id,
      count: d.count,
      avgScore: Math.round(d.avgScore),
    })),
  });
});

// ─── GET /users/:id ─────────────────────────────────────────────
router.get("/:id", async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

// ─── POST /users ────────────────────────────────────────────────
router.post("/", validate(createUserSchema), async (req: Request, res: Response) => {
  const user = await User.create(req.body);

  await Activity.create({
    type: "user_added",
    message: `${user.name} was added to the platform`,
    userId: user._id,
  });

  res.status(201).json(user);
});

// ─── PATCH /users/:id ───────────────────────────────────────────
router.patch("/:id", validate(updateUserSchema), async (req: Request, res: Response) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).lean();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

// ─── DELETE /users/:id ──────────────────────────────────────────
router.delete("/:id", async (req: Request, res: Response) => {
  const user = await User.findByIdAndDelete(req.params.id).lean();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  await Activity.create({
    type: "user_removed",
    message: `${user.name} was removed from the platform`,
  });

  res.json({ message: "User deleted" });
});

export default router;
