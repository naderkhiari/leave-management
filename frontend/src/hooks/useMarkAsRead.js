import { useState } from "react";
import { markAsRead } from "../services/messages.service";

export function useMarkAsRead() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	const submit = async (id) => {
		setLoading(true);
		setError("");
		setSuccess("");
		try {
			const res = await markAsRead(id);
			setSuccess(res.data?.message || "Marked as read");
			return { ok: true, unreadCount: res.data?.unreadCount };
		} catch (err) {
			setError(err?.response?.data?.message || "Error marking notification as read");
			return { ok: false };
		} finally {
			setLoading(false);
		}
	};

	return { submit, loading, error, success  };
}

export default useMarkAsRead;

