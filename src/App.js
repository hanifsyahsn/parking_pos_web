import './App.css';
import {Route, BrowserRouter, Routes, Navigate} from "react-router-dom";
import CheckInPage from "./app/Page/CheckIn";
import CheckOutPage from "./app/Page/CheckOut";

function App() {
  return (
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Navigate to="/check_in" replace />} />
            <Route path="/check_in" element={<CheckInPage/>} />
            <Route path="/check_out" element={<CheckOutPage/>} />
        </Routes>
    </BrowserRouter>
  );
}

export default App;
