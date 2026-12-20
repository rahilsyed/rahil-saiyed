import React from 'react'
type ModalProps = {
    title: string,
    description: string,
    onCancel: () => void,
    onSave: () => void,
}

type FormDataType = {
    title: string;
    description: string;
    image: File | null;
    category: string;
};
const Modal = ({ title, description, onCancel, onSave }: ModalProps) => {
    const [formData, setFormData] = React.useState<FormDataType>({
        title: "",
        description: "",
        image: null,
        category: ""
    })
    const options = [
        "coding",
        "fitness",
        "lifestyle"
    ]

    const handleChange = (e: React.ChangeEvent<HTMLInputElement |
        HTMLTextAreaElement |
        HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    }



    const handleChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null
        setFormData((prev: any) => ({
            ...prev,
            image: file
        }))
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-sm border border-[var(--line-strong)] bg-[var(--bg-panel)] shadow-2xl">

                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-[var(--line-strong)] px-6 py-5">
                    <div>
                        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                            {title}
                        </h2>
                        <p className="mt-1 font-mono text-[11px] tracking-wide text-[var(--text-muted)]">
                            {description}
                        </p>
                    </div>

                    <button className="cursor-pointer rounded-sm px-2 py-1 font-mono text-[12px] text-[var(--text-dim)] transition-colors hover:bg-[var(--cyan-dim)] hover:text-[var(--cyan)]" onClick={onCancel}>
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="bg-[var(--bg)] px-6 py-6">
                    <p className="text-sm leading-6 text-[var(--text-muted)]">
                        <form action="" onSubmit={onSave} className='grid'>
                            <input
                                type='text'
                                className=''
                                placeholder='Title for Blog'
                                name='title'
                                value={formData.title}
                                onChange={handleChange}
                            />
                            <textarea
                                className=''
                                placeholder='Enter Your Content Here'
                                name='description'
                                value={formData.description}
                                onChange={handleChange}
                            />
                            <input
                                type='file'
                                className=''
                                accept="image/*"
                                onChange={handleChangeImage}
                            />
                            <select name="category" value={formData.category} onChange={handleChange}>
                                <option value="" disabled selected>-- Select an option --</option>
                                {options.map((option, index) => (
                                    <option key={index} value={option}>{option}</option>
                                ))}
                            </select>
                        </form>
                    </p>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 border-t border-[var(--line-strong)] px-6 py-4">
                    <button className="cursor-pointer rounded-sm border border-[var(--line-strong)] px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-[var(--text-dim)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]" onClick={onCancel}>
                        Cancel
                    </button>

                    <button className="cursor-pointer rounded-sm border border-[var(--cyan)] bg-[var(--cyan-dim)] px-5 py-2 font-mono text-[11px] uppercase tracking-widest text-[var(--cyan)] transition-colors hover:bg-[var(--cyan)] hover:text-[var(--bg)]">
                        Save Changes
                    </button>
                </div>

            </div>
        </div>

    )
}

export default Modal
