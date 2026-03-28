import express from "express";
import authRoutes from "./modules/auth/auth.routes";
import { errorHandler } from "./middlewares/error.middleware";
import organizationRoutes from "./modules/organizations/organization.routes";
import projectRoutes from "./modules/projects/project.route"
const app = express();

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  next();
});


app.use("/auth", authRoutes);
app.use("/organizations", organizationRoutes);
app.use("/projects", projectRoutes);
app.use(errorHandler);

export default app;
