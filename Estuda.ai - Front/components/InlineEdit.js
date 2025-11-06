
"use client";
import { useState } from "react";

export default function InlineEdit({ value, onSave, placeholder="", className="" }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value||"");
  
  async function commit(){ 
    if(!editing) return; 
    await onSave?.(val); 
    setEditing(false); 
  }
  
  return editing ? (
    <input 
      autoFocus 
      className="input" 
      value={val} 
      placeholder={placeholder}
      onChange={e=>setVal(e.target.value)} 
      onBlur={commit}
      onKeyDown={(e)=>{ 
        if(e.key==='Enter') commit(); 
        if(e.key==='Escape') setEditing(false); 
      }} 
    />
  ) : (
    <button 
      className={`${className} hover:bg-gray-50 px-1 py-0.5 rounded transition-colors`} 
      onClick={()=>setEditing(true)} 
      title="Clique para editar"
    >
      {value || placeholder}
    </button>
  );
}
