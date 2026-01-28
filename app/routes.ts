import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("file/:id", "routes/file.$id.tsx"),
    route("admin", "routes/admin.tsx"),
] satisfies RouteConfig;
