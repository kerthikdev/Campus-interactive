type FieldDescriptor={tagName:string;type:string;label:string;name:string;id:string;autocomplete:string;disabled:boolean;readOnly:boolean};
// Check again at insertion: forms may reuse a DOM node for a different field.
export function trainerFieldAllowed(field:FieldDescriptor){
 if(field.disabled||field.readOnly)return false;
 if(field.tagName!=='TEXTAREA'&&!(field.tagName==='INPUT'&&field.type==='text'))return false;
 if(field.tagName==='TEXTAREA'&&field.type!=='textarea')return false;
 if(/password|one-time-code|username|email|tel|cc-/i.test(field.autocomplete))return false;
 return !/password|passwd|secret|token|api.?key|private.?key|email|phone|credential|ssn|card.?number/i.test([field.label,field.name,field.id].join(' '));
}
