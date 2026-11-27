import React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router.jsx";
import "./styles.css";
const element=document.getElementById("root");
if(element) createRoot(element).render(<React.StrictMode><RouterProvider router={getRouter()}/></React.StrictMode>);
