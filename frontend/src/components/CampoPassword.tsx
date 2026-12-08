import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export default function CampoPassword(props: Props) {
    const [visible, setVisible] = useState(false);
    return (
        <div className="campo-password">
            <input {...props} type={visible ? 'text' : 'password'} />
            <button
                type="button"
                className="campo-password-toggle"
                onClick={() => setVisible((actual) => !actual)}
                aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={visible}
                title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    );
}
