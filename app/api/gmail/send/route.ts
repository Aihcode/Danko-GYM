import { NextRequest, NextResponse } from 'next/server';

interface SendEmailBody {
  to?: string;
  subject?: string;
  bodyText?: string;
}

function encodeBase64Url(input: string): string {
  return Buffer.from(input, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function encodeMimeSubject(subject: string): string {
  const clean = subject.replace(/[\r\n]+/g, ' ').trim().slice(0, 180);
  const b64 = Buffer.from(clean, 'utf-8').toString('base64');
  return `=?UTF-8?B?${b64}?=`;
}

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized: missing Gmail Bearer token' }, { status: 401 });
  }

  let body: SendEmailBody;
  try {
    body = (await req.json()) as SendEmailBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const to = (body.to || '').replace(/[\r\n]+/g, '').trim();
  const subject = (body.subject || '').trim();
  const bodyText = (body.bodyText || '').trim();

  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return NextResponse.json({ error: 'Invalid recipient email address' }, { status: 400 });
  }
  if (!subject || subject.length > 180) {
    return NextResponse.json({ error: 'Invalid email subject' }, { status: 400 });
  }
  if (!bodyText || bodyText.length > 2000) {
    return NextResponse.json({ error: 'Invalid email body' }, { status: 400 });
  }

  const mimeLines = [
    `To: ${to}`,
    `Subject: ${encodeMimeSubject(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    bodyText,
  ];
  const raw = encodeBase64Url(mimeLines.join('\r\n'));

  const gmailRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  const gmailData = (await gmailRes.json()) as {
    id?: string;
    threadId?: string;
    error?: { message?: string };
  };

  if (!gmailRes.ok) {
    return NextResponse.json(
      { error: gmailData.error?.message || 'Gmail API error' },
      { status: gmailRes.status }
    );
  }

  return NextResponse.json({ id: gmailData.id, threadId: gmailData.threadId });
}
