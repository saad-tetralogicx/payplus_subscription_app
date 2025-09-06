import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const RedirectComponent = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Extract the 'id' parameter from the URL query string
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get("id");

    if (id) {
      // Redirect to your custom URL
      navigate(`/subscription/subscriptions/${id}`);
    } else {
      console.error("ID not found in the URL");
    }
  }, [location, navigate]);

  return null; // Render nothing as this component is just for redirection
};

export default RedirectComponent;
