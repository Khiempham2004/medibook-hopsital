# MediBook MongoDB data model

The backend uses one Mongoose model per collection under `src/models/`. All
models use Mongoose `timestamps`, which creates and maintains `createdAt` and
`updatedAt`. ObjectId references are populated when related data is needed;
clinical history and repeated catalog data are not embedded in user documents.

## Collections and relationships

| Collection | Main fields and constraints | Relationships |
| --- | --- | --- |
| `User` | Required name, unique normalized email, password, role enum (`patient`, `doctor`, `admin`), optional phone/avatar, active flag | Identity and authentication record referenced by patient profiles, doctor profiles, appointments, medical records, notifications, and reviews |
| `PatientProfile` | Unique required user ref; date of birth, gender and blood type enums, address, emergency contact, allergies, medical history | One-to-one with `User`; patient-only personal and clinical background |
| `DoctorProfile` | Unique required user ref, required specialty, consultation fee, experience, working hours, status enum | One-to-one with `User`; references `Specialty`, optionally `Department` and `Hospital` |
| `Hospital` | Required name, unique slug, phone, address and active status enum; optional contact details | Parent of departments, services, schedules and appointments |
| `Specialty` | Unique required name, description, image, active flag | Shared specialty catalog used by doctors and optionally departments/services |
| `Department` | Required hospital and name; unique `(hospital, name)`; optional specialty and active status enum | Belongs to one `Hospital`; may classify a doctor or medical service |
| `MedicalService` | Required hospital, name, non-negative price, duration and active status enum; unique `(hospital, name)` | Offered by one hospital; optionally belongs to a department and specialty; may be selected for an appointment |
| `DoctorSchedule` | Required doctor, hospital, weekday enum, validated local `HH:mm` times, slot duration, effective dates and status enum | Recurring availability for a doctor at a hospital; appointments may point to a schedule |
| `Appointment` | Required patient, doctor, date, time slot and reason; status enum (`pending`, `confirmed`, `cancelled`, `completed`, `no_show`) | Patient references `User`; doctor references `DoctorProfile`; optionally references hospital, department, service and schedule |
| `MedicalRecord` | Unique required appointment, patient, doctor and diagnosis; prescriptions, symptoms, attachments and draft/finalized status enum | One record per appointment; references its patient, doctor and optionally hospital |
| `Notification` | Required recipient, type enum, title and message; optional read date | Belongs to a `User`; may reference the related appointment |
| `Review` | Unique required appointment, patient, doctor, rating from 1–5 and published/hidden status enum | One review per appointment; references patient, doctor and optionally hospital |

## Indexes and query behavior

Indexes support user search and role filtering, hospital and specialty text
search, doctor lookup by specialty/hospital/department, department/service
uniqueness per hospital, recurring schedule lookup, appointment calendars and
patient history, medical-record history, unread notifications, and reviews by
doctor or hospital. Unique indexes enforce one patient profile or doctor
profile per user, one medical record and one review per appointment.

The appointment doctor/date/time index accelerates availability checks but is
not a concurrency lock. Booking must still perform an atomic conflict check
(or use a transaction/slot reservation strategy) to prevent simultaneous
requests from claiming the same slot. Cross-collection rules—such as checking
that a referenced user has the patient role or that a department belongs to
the selected hospital—must be validated in the service/controller layer;
MongoDB references do not enforce foreign keys.
