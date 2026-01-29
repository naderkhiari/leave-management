import {createNonWorkingDay} from "../services/nonWorkingDay.service";
import {useState} from "react";
export function useCreateNonWorkingDay() {
    const [form, setForm] = useState({
        date: '',
        name:'',
        type:'',
        description:''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };
    const submit = async () => {
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const payload = {
                date: form.date,
                name: form.name,
                type: form.type,
                description: form.description
            };
            const res = await createNonWorkingDay(payload);
            setSuccess('Jour non ouvrable créé avec succès.');  
            setForm({
                date: '',
                name:'',
                type:'',
                description:''
            });
            return true;
        } catch (err) {
            setError(err.response?.data?.message);
            return false;
        } finally {
            setLoading(false);
        }
    };
    return {
        form,
        handleChange,
        submit,
        loading,
        error,
        success
    };
}  
export default useCreateNonWorkingDay;