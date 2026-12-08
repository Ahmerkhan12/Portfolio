import { Resend } from "resend";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { name, email, message } = await req.json();

  if (!name || !email || !message) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }

  // Mail credentials are required to send a message, not to build the site.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey?.trim()) {
    return NextResponse.json(
      { error: "The contact form is temporarily unavailable. Please email khanahmer526@gmail.com." },
      { status: 503 }
    );
  }
  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send({
    from: "Portfolio Contact <onboarding@resend.dev>",
    to: "khanahmer526@gmail.com",
    subject: `New message from ${name}`,
    html: `<p><strong>Name:</strong> ${name}</p>
           <p><strong>Email:</strong> ${email}</p>
           <p><strong>Message:</strong><br/>${message}</p>`,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
