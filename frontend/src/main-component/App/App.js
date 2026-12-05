import React from 'react';
import AllRoute from '../router'
// import {ToastContainer} from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';
import FloatingButtons from "../../components/Navbar/FloatingButtons";
import LeadCapturePopup from '../../components/Navbar/LeadCapturePopup';



const App = () => { 

  return (
    <div className="App" id='scrool'>
    {/* <FloatingButtons /> */}
          <AllRoute/>
          <LeadCapturePopup/>
          {/* <ToastContainer/> */}
    </div>
  );
}

export default App;
