import { NavLink } from 'react-router-dom';

function LinkButton({ location, buttonId, buttonText, className = '' }) {
  return (
    <NavLink to={location} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
      <button id={buttonId} className={className} type="button">
        {buttonText}
      </button>
    </NavLink>
  );
}

export default LinkButton;