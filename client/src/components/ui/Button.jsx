const styles = {
    primary: 'bg-accent text-white',
    secondary: 'bg-white text-slate-900',
    danger: 'bg-red-700 text-white',
  }
  
  export default function Button({ variant = 'primary', type = 'button', className = '', ...props }) {
    return (
      <button
        type={type}
        className={`min-h-11 rounded-2xl px-5 py-2 font-semibold shadow-clay-button cursor-pointer active:shadow-clay-in active:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent ${styles[variant]} ${className}`}
        {...props}
      />
    )
  }