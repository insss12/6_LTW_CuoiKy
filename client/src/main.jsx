
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import store from "./store";

// CSS chung
import "./styles/global.css";
import "./styles/layout.css";
import "./styles/home.css";
import "./styles/auth.css";
import "./styles/recipes.css";
import "./styles/detail.css";
import "./styles/my-recipes.css";
import "./styles/meal-planner.css";
import "./styles/responsive.css";

// CSS cộng đồng và quản trị
import "./styles/Community.css";
import "./styles/admin.css";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <Provider store={store}>
            <BrowserRouter>
                <AuthProvider>
                    <App />
                </AuthProvider>
            </BrowserRouter>
        </Provider>
    </React.StrictMode>
);
