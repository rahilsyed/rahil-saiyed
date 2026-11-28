import { useEffect } from "react";
import { _trackVisitor } from "../data-services/visitor";

const TRACKED_KEY = "visitorTracked";

// Tracks the visitor once per browser session (a new tab or a reopened browser counts as a new visit)
const useVisitorTracker = () => {
    useEffect(() => {
        if (sessionStorage.getItem(TRACKED_KEY)) return;

        // Set the flag before the request so StrictMode's double effect run doesn't send it twice
        sessionStorage.setItem(TRACKED_KEY, "true");

        _trackVisitor().catch(() => {
            // Tracking is silent for visitors: allow a retry on the next page load
            sessionStorage.removeItem(TRACKED_KEY);
        });
    }, []);
};

export default useVisitorTracker;
