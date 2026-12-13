import "dotenv/config";
import { createHash } from "crypto";
import mongoose, { Model } from "mongoose";
import bcrypt from "bcryptjs";
import User, { IUser } from "./models/User";
import PatientProfile from "./models/PatientProfile";
import DoctorProfile, { IDoctorProfile, IWorkingHour } from "./models/DoctorProfile";
import Hospital from "./models/Hospital";
import Specialty from "./models/Specialty";
import Department, { IDepartment } from "./models/Department";
import MedicalService from "./models/MedicalService";
import DoctorSchedule, { Weekday } from "./models/DoctorSchedule";
import Appointment from "./models/Appointment";

const demoPassword = process.env.DEMO_SEED_PASSWORD || "MediBookDev123!";

const specialtiesData = [
  ["Cardiology", "Heart and cardiovascular care"],
  ["Dermatology", "Skin, hair, and nail care"],
  ["Endocrinology", "Hormone and metabolic disorders"],
  ["Gastroenterology", "Digestive system care"],
  ["Neurology", "Brain and nervous system care"],
  ["Ophthalmology", "Eye and vision care"],
  ["Orthopedics", "Bone, joint, and musculoskeletal care"],
  ["Pediatrics", "Medical care for children"],
] as const;

const hospitalsData = [
  { name: "MediBook Central Hospital", slug: "medibook-central", city: "Ha Noi" },
  { name: "MediBook Riverside Hospital", slug: "medibook-riverside", city: "Ho Chi Minh City" },
  { name: "MediBook Da Nang Hospital", slug: "medibook-da-nang", city: "Da Nang" },
  { name: "MediBook Hue Hospital", slug: "medibook-hue", city: "Hue" },
  { name: "MediBook Can Tho Hospital", slug: "medibook-can-tho", city: "Can Tho" },
] as const;

const doctorNames = [
  "An Nguyen", "Bao Tran", "Chi Le", "Duc Pham", "Giang Hoang",
  "Hanh Vu", "Khanh Do", "Linh Bui", "Minh Dang", "Trang Phan",
];

const patientNames = [
  "Anh Nguyen", "Binh Tran", "Chau Le", "Dat Pham", "Em Hoang",
  "Phuc Vu", "Ha Do", "Hoa Bui", "Hung Dang", "Khanh Phan",
  "Kiet Nguyen", "Lan Tran", "Long Le", "Mai Pham", "Nam Hoang",
  "Nhi Vu", "Phong Do", "Quynh Bui", "Son Dang", "Thao Phan",
];

const weekdays: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

async function upsertBy(
  model: Model<any>,
  filter: Record<string, unknown>,
  values: Record<string, unknown>,
): Promise<any> {
  const document = await model.findOneAndUpdate(
    filter,
    { $setOnInsert: values },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  if (!document) {
    throw new Error(`Failed to seed ${model.modelName}`);
  }
  return document;
}

function stableObjectId(key: string): mongoose.Types.ObjectId {
  const hex = createHash("sha256").update(`medibook-seed:${key}`).digest("hex").slice(0, 24);
  return new mongoose.Types.ObjectId(hex);
}

function getWeekday(date: Date): Weekday {
  const day = date.getUTCDay();
  const names: Weekday[] = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  return names[day];
}

function addWeekdays(start: Date, count: number): Date {
  const date = new Date(start);
  let weekdaysAdded = 0;
  while (weekdaysAdded < count) {
    if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) {
      weekdaysAdded += 1;
    }
    if (weekdaysAdded < count) {
      date.setUTCDate(date.getUTCDate() + 1);
    }
  }
  return date;
}

async function seed(): Promise<void> {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("Set MONGO_URI or MONGODB_URI before running the seed script.");
  }

  await mongoose.connect(mongoUri);
  try {
    const passwordHash = await bcrypt.hash(demoPassword, 10);

    const specialties = await Promise.all(
      specialtiesData.map(([name, description]) =>
        upsertBy(Specialty, { name }, {
          name,
          description,
          isActive: true,
        }),
      ),
    );

    const hospitals = await Promise.all(
      hospitalsData.map((item) =>
        upsertBy(Hospital, { slug: item.slug }, {
          name: item.name,
          slug: item.slug,
          phone: "+84-28-5550-1000",
          email: `contact@${item.slug}.test`,
          address: {
            line: "100 Health Avenue",
            city: item.city,
            country: "Vietnam",
          },
          status: "active",
        }),
      ),
    );

    const createUser = (name: string, email: string, role: IUser["role"], index: number) =>
      upsertBy(User, { email }, {
        name,
        email,
        password: passwordHash,
        phone: `+8490000${String(index).padStart(4, "0")}`,
        role,
        isActive: true,
      });

    await createUser("MediBook Administrator", "admin@medibook.test", "admin", 1);

    for (let index = 0; index < 3; index += 1) {
      await createUser(
        `Receptionist ${index + 1}`,
        `receptionist${index + 1}@medibook.test`,
        "receptionist",
        index + 2,
      );
    }

    const departments = new Map<string, IDepartment>();
    const ensureDepartment = async (
      hospitalIndex: number,
      specialtyIndex: number,
    ) => {
      const hospital = hospitals[hospitalIndex];
      const specialty = specialties[specialtyIndex];
      const key = `${hospital._id.toString()}:${specialty._id.toString()}`;
      const cached = departments.get(key);
      if (cached) return cached;

      const department = await upsertBy(
        Department,
        { hospital: hospital._id, name: `${specialty.name} Department` },
        {
          hospital: hospital._id,
          specialty: specialty._id,
          name: `${specialty.name} Department`,
          description: `Department for ${specialty.name.toLowerCase()} care.`,
          status: "active",
        },
      );
      departments.set(key, department);
      return department;
    };

    const doctorProfiles: Array<{
      user: IUser;
      profile: IDoctorProfile;
      hospitalIndex: number;
      specialtyIndex: number;
    }> = [];
    const doctorWorkingHours = new Map<string, IWorkingHour[]>();

    for (let index = 0; index < doctorNames.length; index += 1) {
      const email = `doctor${String(index + 1).padStart(2, "0")}@medibook.test`;
      const hospitalIndex = index % hospitals.length;
      const specialtyIndex = index % specialties.length;
      const user = await createUser(doctorNames[index], email, "doctor", index + 5);
      const department = await ensureDepartment(hospitalIndex, specialtyIndex);
      const workingHours = weekdays.map((dayOfWeek) => ({
        dayOfWeek,
        startTime: "09:00",
        endTime: "17:00",
      }));
      const profile = await upsertBy(DoctorProfile, { user: user._id }, {
        user: user._id,
        specialty: specialties[specialtyIndex]._id,
        hospital: hospitals[hospitalIndex]._id,
        department: department._id,
        bio: `Experienced ${specialties[specialtyIndex].name.toLowerCase()} doctor.`,
        education: ["MediBook Medical University"],
        languages: ["Vietnamese", "English"],
        consultationFee: 300000 + index * 50000,
        experienceYears: 5 + index,
        workingHours,
        status: "Active",
      });
      doctorWorkingHours.set(profile._id.toString(), workingHours);
      doctorProfiles.push({ user, profile, hospitalIndex, specialtyIndex });
    }

    for (const { profile, hospitalIndex, specialtyIndex } of doctorProfiles) {
      const department = await ensureDepartment(hospitalIndex, specialtyIndex);
      const workingHours = doctorWorkingHours.get(profile._id.toString()) || [];

      for (const hours of workingHours) {
        const scheduleId = stableObjectId(`${profile._id}:${hours.dayOfWeek}`);
        await upsertBy(DoctorSchedule, { _id: scheduleId }, {
          _id: scheduleId,
          doctor: profile._id,
          hospital: hospitals[hospitalIndex]._id,
          department: department._id,
          weekday: hours.dayOfWeek as Weekday,
          startTime: hours.startTime,
          endTime: hours.endTime,
          slotDurationMinutes: 30,
          effectiveFrom: new Date("2026-01-05T00:00:00.000Z"),
          status: "active",
        });
      }
    }

    const patients: IUser[] = [];
    for (let index = 0; index < patientNames.length; index += 1) {
      const email = `patient${String(index + 1).padStart(2, "0")}@medibook.test`;
      const user = await createUser(patientNames[index], email, "patient", index + 15);
      await upsertBy(PatientProfile, { user: user._id }, {
        user: user._id,
        dateOfBirth: new Date(Date.UTC(1985 + (index % 20), index % 12, 1 + (index % 27))),
        gender: index % 2 === 0 ? "female" : "male",
        bloodType: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"][index % 8],
        address: {
          line: `${10 + index} Sample Street`,
          city: hospitals[index % hospitals.length].address.city,
          country: "Vietnam",
        },
        emergencyContact: {
          name: `Emergency Contact ${index + 1}`,
          relationship: "Family",
          phone: `+8491000${String(index).padStart(4, "0")}`,
        },
        allergies: index % 4 === 0 ? ["Pollen"] : [],
        medicalHistory: index % 3 === 0 ? ["Routine check-up"] : [],
      });
      patients.push(user);
    }

    const serviceNames = [
      "General consultation",
      "Cardiac screening",
      "Skin consultation",
      "Diabetes assessment",
      "Digestive health consultation",
      "Neurology consultation",
      "Vision examination",
      "Orthopedic assessment",
      "Child wellness visit",
      "Preventive health check",
    ];

    const seededServices = new Map<string, mongoose.Types.ObjectId>();
    for (let index = 0; index < serviceNames.length; index += 1) {
      const hospitalIndex = index % hospitals.length;
      const specialtyIndex = index % specialties.length;
      const hospital = hospitals[hospitalIndex];
      const specialty = specialties[specialtyIndex];
      const department = await ensureDepartment(hospitalIndex, specialtyIndex);
      const service = await upsertBy(
        MedicalService,
        { hospital: hospital._id, name: serviceNames[index] },
        {
          hospital: hospital._id,
          department: department._id,
          specialty: specialty._id,
          name: serviceNames[index],
          description: `Development sample service: ${serviceNames[index].toLowerCase()}.`,
          price: 250000 + index * 50000,
          durationMinutes: index % 2 === 0 ? 30 : 45,
          status: "active",
        },
      );
      seededServices.set(
        `${hospital._id.toString()}:${specialty._id.toString()}`,
        service._id,
      );
    }

    const appointmentStatuses = [
      "completed",
      "completed",
      "no_show",
      "cancelled",
      "confirmed",
      "pending",
      "confirmed",
      "pending",
      "cancelled",
      "completed",
      "no_show",
      "confirmed",
      "pending",
      "completed",
      "confirmed",
    ] as const;
    const previousStart = new Date("2026-11-02T00:00:00.000Z");
    const upcomingStart = new Date("2027-01-04T00:00:00.000Z");
    for (let index = 0; index < appointmentStatuses.length; index += 1) {
      const doctor = doctorProfiles[index % doctorProfiles.length];
      const patient = patients[index % patients.length];
      const status = appointmentStatuses[index];
      const start = status === "pending" || status === "confirmed" ? upcomingStart : previousStart;
      const appointmentDate = addWeekdays(start, Math.floor(index / 2) + 1);
      const weekday = getWeekday(appointmentDate);
      const schedule = await DoctorSchedule.findOne({
        doctor: doctor.profile._id,
        weekday,
        status: "active",
      });
      if (!schedule) {
        throw new Error(`No active ${weekday} schedule found for ${doctor.user.email}`);
      }
      const hospital = hospitals[doctor.hospitalIndex];
      const specialty = specialties[doctor.specialtyIndex];
      const serviceId = seededServices.get(
        `${hospital._id.toString()}:${specialty._id.toString()}`,
      );
      if (!serviceId) {
        throw new Error(`No seeded service found for ${hospital.name} / ${specialty.name}`);
      }
      const appointmentId = stableObjectId(`appointment-${index + 1}`);

      await upsertBy(Appointment, { _id: appointmentId }, {
        _id: appointmentId,
        patient: patient._id,
        doctor: doctor.profile._id,
        hospital: hospital._id,
        department: doctor.profile.department,
        service: serviceId,
        schedule: schedule._id,
        appointmentDate,
        timeSlot: `${String(9 + (index % 6)).padStart(2, "0")}:00 - ${String(9 + (index % 6)).padStart(2, "0")}:30`,
        status,
        reason: "Development sample appointment",
        ...(status === "cancelled"
          ? { cancellationReason: "Patient requested cancellation." }
          : {}),
      });
    }

    console.log("MediBook development seed completed (safe to run again).");
    console.log(`Demo password: ${demoPassword}`);
    console.log("Admin: admin@medibook.test");
    console.log("Receptionist: receptionist1@medibook.test (also receptionist2/3)");
    console.log("Doctor: doctor01@medibook.test (doctor01-doctor10)");
    console.log("Patient: patient01@medibook.test (patient01-patient20)");
  } finally {
    await mongoose.disconnect();
  }
}

void seed().catch((error: unknown) => {
  console.error("MediBook seed failed:", error);
  process.exitCode = 1;
});
