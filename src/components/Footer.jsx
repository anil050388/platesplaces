import Clock from "./Clock.jsx";
import "./footer.css";

export default function Footer(){
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-left">© {new Date().getFullYear()} PlatesPlaces.com</div>
        <div className="footer-right">
          <Clock />
        </div>
      </div>
    </footer>
  );
}
