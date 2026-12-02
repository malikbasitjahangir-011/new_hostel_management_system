import React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const getFieldName = (label) => label
  .toLowerCase()
  .replace(/[^a-z0-9]+(.)/g, (_, character) => character.toUpperCase())
  .replace(/[^a-z0-9]/g, "");

const getFieldSchema = (field) => {
  if (field.type === "select") {
    return z.string().min(1, `${field.label} is required.`);
  }

  if (field.type === "email") {
    return z.string().trim().min(1, "Email is required.").email("Enter a valid email address.");
  }

  if (field.type === "password") {
    return z.string().min(8, "Password must be at least 8 characters.");
  }

  if (field.type === "number") {
    return z.number({
      required_error: `${field.label} is required.`,
      invalid_type_error: `${field.label} must be a valid number.`
    }).finite(`${field.label} must be a valid number.`).positive(`${field.label} must be greater than 0.`);
  }

  if (field.type === "tel") {
    return z.string().trim().min(1, "Phone number is required.").regex(/^(?:\+92|0)3\d{9}$/, "Enter a valid Pakistani phone number.");
  }

  if (/address/i.test(field.label)) {
    return z.string().trim().min(10, "Address must be at least 10 characters.");
  }

  if (/reason/i.test(field.label)) {
    return z.string().trim().min(5, "Please provide a reason of at least 5 characters.");
  }

  return z.string().trim().min(2, `${field.label} must be at least 2 characters.`);
};

export function showError(error) {
  const responseData = error.response?.data;
  const responseMessage = typeof responseData === "string" ? responseData : responseData?.message;

  if (responseMessage) {
    alert(responseMessage);
  } else if (error.request) {
    alert("Could not connect to the backend. Start MongoDB and the backend, then try again.");
  } else {
    alert(error.message || "Something went wrong. Please try again.");
  }
}

export function showSuccess(response) {
  alert(response.data?.message || response.data || "Operation completed successfully.");
}

export function FormShell({ title, subtitle, children }) {
  return <main className="form-page"><div className="container"><div className="form-card mx-auto">
    <h2 className="fw-bold">{title}</h2><p className="text-muted">{subtitle}</p>{children}
  </div></div></main>;
}

export function Field({ label, name, register, errors, type = "text", ...rest }) {
  return <div className="mb-3"><label className="form-label fw-semibold">{label}</label>
    <input className={`form-control form-control-lg ${errors[name] ? "is-invalid" : ""}`} type={type} {...register(name)} {...rest} />
    {errors[name] && <small className="text-danger">{errors[name].message}</small>}
  </div>;
}

export function SelectField({ label, name, register, errors, children }) {
  return <div className="mb-3"><label className="form-label fw-semibold">{label}</label>
    <select className={`form-select form-select-lg ${errors[name] ? "is-invalid" : ""}`} {...register(name)}>
      <option value="">Select {label.toLowerCase()}</option>{children}
    </select>
    {errors[name] && <small className="text-danger">{errors[name].message}</small>}
  </div>;
}

function SimpleFormCard({ badge, title, description, fields, submitLabel = "Save", danger = false }) {
  const [submitted, setSubmitted] = useState(false);
  const schema = z.object(Object.fromEntries(fields.map((field) => [getFieldName(field.label), getFieldSchema(field)])));
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(fields.map((field) => [
      getFieldName(field.label),
      field.type === "number" && field.defaultValue !== undefined ? Number(field.defaultValue) : field.defaultValue ?? ""
    ]))
  });

  const onSubmit = () => setSubmitted(true);
  const handleReset = () => { reset(); setSubmitted(false); };

  return <div className="form-card-container"><div className={`card shadow-sm ${danger ? "border-danger" : ""}`}>
    <div className={`card-body p-4 ${danger ? "bg-danger-subtle" : ""}`}>
      {badge && <span className={`badge ${danger ? "bg-danger" : "bg-primary"} mb-2`}>{badge}</span>}
      <h4 className={`fw-bold mb-1 ${danger ? "text-danger" : ""}`}>{title}</h4>
      <small className="text-muted">{description}</small>
      {submitted && <div className={`alert ${danger ? "alert-danger" : "alert-success"} py-2 mt-3`}>{danger ? "Action completed successfully." : "Saved successfully."}</div>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-3"><div className="row g-3">
        {fields.map((field) => {
          const fieldName = getFieldName(field.label);
          return <div className={field.fullWidth ? "col-12" : "col-md-6"} key={field.label}>
            <label className="form-label" htmlFor={fieldName}>{field.label}</label>
            {field.type === "select" ? <select id={fieldName} className={`form-select ${errors[fieldName] ? "is-invalid" : ""}`} {...register(fieldName)}>{field.options.map((option) => <option key={option}>{option}</option>)}</select> : <input id={fieldName} type={field.type || "text"} className={`form-control ${errors[fieldName] ? "is-invalid" : ""}`} placeholder={field.placeholder} {...register(fieldName, field.type === "number" ? { valueAsNumber: true } : {})} />}
            {errors[fieldName] && <div className="invalid-feedback d-block">{errors[fieldName].message}</div>}
          </div>;
        })}
        <div className="col-12 d-flex gap-2 pt-2"><button type="submit" className={`btn ${danger ? "btn-danger" : "btn-primary"} px-4`}>{submitLabel}</button><button type="button" className="btn btn-outline-secondary" onClick={handleReset}>Reset</button></div>
      </div></form>
    </div>
  </div></div>;
}

export default SimpleFormCard;
