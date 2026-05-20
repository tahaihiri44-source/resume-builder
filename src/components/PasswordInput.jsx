import React, { useState } from 'react';
import { FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';

const PasswordInput = ({
  id,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  minLength,
  autoComplete,
  className = '',
  inputClassName = 'py-3',
  leftIcon: LeftIcon = FaLock
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <LeftIcon
        className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none"
        aria-hidden
      />
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        className={`w-full pl-10 pr-11 border border-gray-300 rounded-md text-gray-900 focus:ring-blue-500 focus:border-blue-500 focus:outline-none ${inputClassName} ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
      </button>
    </div>
  );
};

export default PasswordInput;
