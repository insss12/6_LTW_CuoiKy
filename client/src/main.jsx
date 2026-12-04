import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import App from "./App";
import store from "./store";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

import "./styles/theme.css";
import "./styles/global.css";
import "./styles/layout.css";
import "./styles/home.css";
import "./styles/auth.css";
import "./styles/recipes.css";
import "./styles/detail.css";
import "./styles/responsive.css";
import "./styles/Community.css";
import "./styles/admin.css";
import "./styles/meal-planner.css";
import "./styles/my-recipes.css";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <Provider store={store}>
            <BrowserRouter>
                <ThemeProvider>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </ThemeProvider>
            </BrowserRouter>
        </Provider>
    </React.StrictMode>
);
