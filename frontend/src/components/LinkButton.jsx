import { NavLink } from 'react-router-dom';

function LinkButton({ location, buttonId, buttonText, icon: Icon, className = '' }) {
  return (
    <NavLink
      to={location}
      id={buttonId}
      className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} ${className}`.trim()}
    >
      {Icon && <Icon size={16} />}
      <span>{buttonText}</span>
    </NavLink>
  );
}

export default LinkButton;
