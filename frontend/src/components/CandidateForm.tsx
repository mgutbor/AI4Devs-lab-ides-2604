import React, { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import CVUploader from './CVUploader';
import { createCandidate, ApiError } from '../api/candidates';
import { CreateCandidatePayload } from '../types/candidate';
import {
  candidateFormSchema,
  CandidateFormValues,
} from '../validators/candidateForm.schema';

const emptyEducation = () => ({
  institution: '',
  degree: '',
  startDate: '',
  endDate: '',
});

const emptyExperience = () => ({
  company: '',
  position: '',
  startDate: '',
  endDate: '',
  current: false,
});

interface CandidateFormProps {
  onCancel: () => void;
  onSuccess: (candidateId: string) => void;
}

const buildPayload = (values: CandidateFormValues): CreateCandidatePayload => {
  const education = values.education
    .filter(
      (entry) =>
        entry.institution.trim() &&
        entry.degree.trim() &&
        entry.startDate.trim(),
    )
    .map((entry) => ({
      institution: entry.institution.trim(),
      degree: entry.degree.trim(),
      startDate: entry.startDate,
      endDate: entry.endDate.trim() || null,
    }));

  const experience = values.experience
    .filter(
      (entry) =>
        entry.company.trim() && entry.position.trim() && entry.startDate.trim(),
    )
    .map((entry) => ({
      company: entry.company.trim(),
      position: entry.position.trim(),
      startDate: entry.startDate,
      endDate: entry.current ? null : entry.endDate.trim() || null,
      current: entry.current,
    }));

  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim() || undefined,
    address: values.address.trim() || undefined,
    cvUrl: values.cvUrl,
    education,
    experience,
  };
};

const CandidateForm: React.FC<CandidateFormProps> = ({
  onCancel,
  onSuccess,
}) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cvUploading, setCvUploading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    clearErrors,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = useForm<CandidateFormValues>({
    resolver: zodResolver(candidateFormSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      cvUrl: '',
      education: [emptyEducation()],
      experience: [emptyExperience()],
    },
  });

  const cvUrl = watch('cvUrl');

  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation,
  } = useFieldArray({ control, name: 'education' });

  const {
    fields: experienceFields,
    append: appendExperience,
    remove: removeExperience,
  } = useFieldArray({ control, name: 'experience' });

  const fieldsDisabled = isSubmitting || cvUploading;

  const isSubmitDisabled = !isValid || isSubmitting || cvUploading;

  const onSubmit = async (values: CandidateFormValues) => {
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      const candidateId = await createCandidate(buildPayload(values));
      setSuccessMessage('Candidate created successfully');
      onSuccess(candidateId);
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Unexpected server error');
      }
    }
  };

  const fieldClass = (hasError: boolean) =>
    `form-field${hasError ? ' form-field--invalid' : ''}`;

  return (
    <form
      className="candidate-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <h2 className="form-title">Add Candidate</h2>

      {successMessage && (
        <p className="form-banner form-banner--success" role="status">
          {successMessage}
        </p>
      )}
      {submitError && (
        <p className="form-banner form-banner--error" role="alert">
          {submitError}
        </p>
      )}

      <section className="form-section">
        <h3 className="section-title">Personal information</h3>
        <div className="form-grid">
          <div className={fieldClass(!!errors.firstName)}>
            <label className="field-label" htmlFor="firstName">
              First name *
            </label>
            <input
              id="firstName"
              type="text"
              maxLength={50}
              disabled={fieldsDisabled}
              aria-invalid={!!errors.firstName}
              {...register('firstName')}
            />
            {errors.firstName && (
              <p className="form-error" role="alert">
                {errors.firstName.message}
              </p>
            )}
          </div>

          <div className={fieldClass(!!errors.lastName)}>
            <label className="field-label" htmlFor="lastName">
              Last name *
            </label>
            <input
              id="lastName"
              type="text"
              maxLength={50}
              disabled={fieldsDisabled}
              aria-invalid={!!errors.lastName}
              {...register('lastName')}
            />
            {errors.lastName && (
              <p className="form-error" role="alert">
                {errors.lastName.message}
              </p>
            )}
          </div>

          <div className={fieldClass(!!errors.email)}>
            <label className="field-label" htmlFor="email">
              Email *
            </label>
            <input
              id="email"
              type="email"
              maxLength={100}
              disabled={fieldsDisabled}
              aria-invalid={!!errors.email}
              {...register('email')}
            />
            {errors.email && (
              <p className="form-error" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className={fieldClass(!!errors.phone)}>
            <label className="field-label" htmlFor="phone">
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              placeholder="+34123456789"
              disabled={fieldsDisabled}
              aria-invalid={!!errors.phone}
              {...register('phone')}
            />
            {errors.phone && (
              <p className="form-error" role="alert">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div className={fieldClass(!!errors.address)}>
            <label className="field-label" htmlFor="address">
              Address
            </label>
            <input
              id="address"
              type="text"
              disabled={fieldsDisabled}
              aria-invalid={!!errors.address}
              {...register('address')}
            />
            {errors.address && (
              <p className="form-error" role="alert">
                {errors.address.message}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="form-section">
        <div className={fieldClass(!!errors.cvUrl)}>
          <CVUploader
            cvUrl={cvUrl || null}
            onUploaded={(url) => {
              setValue('cvUrl', url, { shouldValidate: true });
              clearErrors('cvUrl');
            }}
            onClear={() => {
              setValue('cvUrl', '', { shouldValidate: true });
            }}
            onUploadingChange={setCvUploading}
            disabled={fieldsDisabled}
          />
          {errors.cvUrl && (
            <p className="form-error" role="alert">
              {errors.cvUrl.message}
            </p>
          )}
        </div>
      </section>

      <section className="form-section">
        <div className="section-header">
          <h3 className="section-title">Education</h3>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => appendEducation(emptyEducation())}
            disabled={fieldsDisabled}
          >
            Add education
          </button>
        </div>
        {educationFields.map((field, index) => (
          <div key={field.id} className="repeatable-block">
            <div className="form-grid">
              <div
                className={fieldClass(!!errors.education?.[index]?.institution)}
              >
                <label
                  className="field-label"
                  htmlFor={`institution-${index}`}
                >
                  Institution
                </label>
                <input
                  id={`institution-${index}`}
                  type="text"
                  maxLength={100}
                  disabled={fieldsDisabled}
                  aria-invalid={!!errors.education?.[index]?.institution}
                  {...register(`education.${index}.institution`)}
                />
                {errors.education?.[index]?.institution && (
                  <p className="form-error" role="alert">
                    {errors.education[index]?.institution?.message}
                  </p>
                )}
              </div>

              <div className={fieldClass(!!errors.education?.[index]?.degree)}>
                <label className="field-label" htmlFor={`degree-${index}`}>
                  Degree
                </label>
                <input
                  id={`degree-${index}`}
                  type="text"
                  maxLength={100}
                  disabled={fieldsDisabled}
                  aria-invalid={!!errors.education?.[index]?.degree}
                  {...register(`education.${index}.degree`)}
                />
                {errors.education?.[index]?.degree && (
                  <p className="form-error" role="alert">
                    {errors.education[index]?.degree?.message}
                  </p>
                )}
              </div>

              <div
                className={fieldClass(!!errors.education?.[index]?.startDate)}
              >
                <label className="field-label" htmlFor={`edu-start-${index}`}>
                  Start date
                </label>
                <input
                  id={`edu-start-${index}`}
                  type="date"
                  disabled={fieldsDisabled}
                  aria-invalid={!!errors.education?.[index]?.startDate}
                  {...register(`education.${index}.startDate`)}
                />
                {errors.education?.[index]?.startDate && (
                  <p className="form-error" role="alert">
                    {errors.education[index]?.startDate?.message}
                  </p>
                )}
              </div>

              <div
                className={fieldClass(!!errors.education?.[index]?.endDate)}
              >
                <label className="field-label" htmlFor={`edu-end-${index}`}>
                  End date
                </label>
                <input
                  id={`edu-end-${index}`}
                  type="date"
                  disabled={fieldsDisabled}
                  aria-invalid={!!errors.education?.[index]?.endDate}
                  {...register(`education.${index}.endDate`)}
                />
                {errors.education?.[index]?.endDate && (
                  <p className="form-error" role="alert">
                    {errors.education[index]?.endDate?.message}
                  </p>
                )}
              </div>
            </div>
            {educationFields.length > 1 && (
              <button
                type="button"
                className="btn btn-secondary btn-small"
                onClick={() => removeEducation(index)}
                disabled={fieldsDisabled}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </section>

      <section className="form-section">
        <div className="section-header">
          <h3 className="section-title">Work experience</h3>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => appendExperience(emptyExperience())}
            disabled={fieldsDisabled}
          >
            Add experience
          </button>
        </div>
        {experienceFields.map((field, index) => {
          const isCurrent = watch(`experience.${index}.current`);
          const currentField = register(`experience.${index}.current`);

          return (
            <div key={field.id} className="repeatable-block">
              <div className="form-grid">
                <div
                  className={fieldClass(!!errors.experience?.[index]?.company)}
                >
                  <label className="field-label" htmlFor={`company-${index}`}>
                    Company
                  </label>
                  <input
                    id={`company-${index}`}
                    type="text"
                    maxLength={100}
                    disabled={fieldsDisabled}
                    aria-invalid={!!errors.experience?.[index]?.company}
                    {...register(`experience.${index}.company`)}
                  />
                  {errors.experience?.[index]?.company && (
                    <p className="form-error" role="alert">
                      {errors.experience[index]?.company?.message}
                    </p>
                  )}
                </div>

                <div
                  className={fieldClass(!!errors.experience?.[index]?.position)}
                >
                  <label className="field-label" htmlFor={`position-${index}`}>
                    Position
                  </label>
                  <input
                    id={`position-${index}`}
                    type="text"
                    maxLength={100}
                    disabled={fieldsDisabled}
                    aria-invalid={!!errors.experience?.[index]?.position}
                    {...register(`experience.${index}.position`)}
                  />
                  {errors.experience?.[index]?.position && (
                    <p className="form-error" role="alert">
                      {errors.experience[index]?.position?.message}
                    </p>
                  )}
                </div>

                <div
                  className={fieldClass(!!errors.experience?.[index]?.startDate)}
                >
                  <label className="field-label" htmlFor={`exp-start-${index}`}>
                    Start date
                  </label>
                  <input
                    id={`exp-start-${index}`}
                    type="date"
                    disabled={fieldsDisabled}
                    aria-invalid={!!errors.experience?.[index]?.startDate}
                    {...register(`experience.${index}.startDate`)}
                  />
                  {errors.experience?.[index]?.startDate && (
                    <p className="form-error" role="alert">
                      {errors.experience[index]?.startDate?.message}
                    </p>
                  )}
                </div>

                <div
                  className={fieldClass(!!errors.experience?.[index]?.endDate)}
                >
                  <label className="field-label" htmlFor={`exp-end-${index}`}>
                    End date
                  </label>
                  <input
                    id={`exp-end-${index}`}
                    type="date"
                    disabled={fieldsDisabled || isCurrent}
                    aria-invalid={!!errors.experience?.[index]?.endDate}
                    {...register(`experience.${index}.endDate`)}
                  />
                  {errors.experience?.[index]?.endDate && (
                    <p className="form-error" role="alert">
                      {errors.experience[index]?.endDate?.message}
                    </p>
                  )}
                </div>

                <div className="form-field form-field--checkbox">
                  <label htmlFor={`current-${index}`}>
                    <input
                      id={`current-${index}`}
                      type="checkbox"
                      disabled={fieldsDisabled}
                      name={currentField.name}
                      ref={currentField.ref}
                      onBlur={currentField.onBlur}
                      checked={isCurrent}
                      onChange={(event) => {
                        currentField.onChange(event);
                        if (event.target.checked) {
                          setValue(`experience.${index}.endDate`, '', {
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                    Current position
                  </label>
                </div>
              </div>
              {experienceFields.length > 1 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  onClick={() => removeExperience(index)}
                  disabled={fieldsDisabled}
                >
                  Remove
                </button>
              )}
            </div>
          );
        })}
      </section>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={fieldsDisabled}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitDisabled}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Creating…' : 'Create candidate'}
        </button>
      </div>
    </form>
  );
};

export default CandidateForm;
