import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from "typeorm";
import { BaseAuditColumns } from "./base-audit-columns.entity";
import { Role } from "./role.entity";

@Entity("users")
@Unique(["email"])
@Index(["google_id"])
export class User extends BaseAuditColumns {
  @Column({ type: "uuid" })
  role_id: string;

  @Column({ type: "varchar" })
  name: string;

  @Column({ type: "varchar" })
  email: string;

  @Column({ type: "varchar", nullable: true })
  password: string; // Nullable for Google SSO users

  @Column({ type: "varchar", nullable: true })
  google_id: string; // Google's unique user ID

  @Column({ type: "varchar", nullable: true })
  avatar: string; // Profile picture URL from Google

  @Column({ type: "varchar", default: "credentials" })
  provider: string; // 'credentials' or 'google'

  @ManyToOne(() => Role)
  @JoinColumn({ name: "role_id" })
  role: Role;
}
