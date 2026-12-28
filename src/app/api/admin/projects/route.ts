import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  deleteManagedProject,
  recordAuditLog,
  upsertManagedProject,
} from "@/lib/db";
import {
  assertSameOrigin,
  getClientIp,
  hashIp,
  isSafeUrl,
  getSessionFromRequest,
  readJsonBody,
} from "@/lib/security";
import { ManagedProject } from "@/lib/site-types";

export async function POST(request: Request) {
  if (!getSessionFromRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden origin" }, { status: 403 });
  }

  try {
    const body = await readJsonBody<Partial<ManagedProject>>(request, 128 * 1024);
    if (!body.name || !body.description || !body.category) {
      return NextResponse.json(
        { ok: false, error: "Name, category, and description are required." },
        { status: 400 }
      );
    }

    if (
      !isSafeUrl(body.liveUrl) ||
      !isSafeUrl(body.sourceUrl) ||
      !isSafeUrl(body.image)
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid or unsafe URL in project fields." },
        { status: 400 }
      );
    }

    const id =
      (body.id || body.name)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || `project-${Date.now()}`;

    const project: ManagedProject = {
      id,
      name: body.name.trim(),
      category: body.category.trim(),
      description: body.description.trim(),
      role: (body.role || "Full-Stack Developer").trim(),
      stack: Array.isArray(body.stack)
        ? body.stack.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean).slice(0, 30)
        : [],
      outcome: (body.outcome || "").trim(),
      liveUrl: body.liveUrl?.trim() || null,
      sourceUrl: body.sourceUrl?.trim() || null,
      image: body.image?.trim() || null,
      visualType: body.visualType || "architecture",
      visible: body.visible ?? true,
      sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : 99,
    };

    const projects = await upsertManagedProject(project);
    await recordAuditLog("project_upserted", hashIp(getClientIp(request)), {
      projectId: project.id,
    });

    revalidatePath("/");
    revalidatePath("/projects");

    return NextResponse.json({ ok: true, projects });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save project",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!getSessionFromRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden origin" }, { status: 403 });
  }

  try {
    const { id } = await readJsonBody<{ id?: string }>(request, 8 * 1024);
    if (!id) {
      return NextResponse.json({ ok: false, error: "Project id required" }, { status: 400 });
    }

    const projects = await deleteManagedProject(id);
    await recordAuditLog("project_deleted", hashIp(getClientIp(request)), {
      projectId: id,
    });

    revalidatePath("/");
    revalidatePath("/projects");

    return NextResponse.json({ ok: true, projects });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to delete project",
      },
      { status: 500 }
    );
  }
}
