import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '../../../lib/db';
import { normalizeUrl } from '../../../lib/url';

interface CheckResult {
  isMalicious: boolean;
  label: string | null;
  message: string;
  score: number;
  riskLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical';
}

const knownLabels = ['benign', 'phishing', 'malware', 'defacement'];

function extractUrl(value: string): string {
  const trimmed = value.trim();
  const parts = trimmed.split(',').map((part) => part.trim());
  if (parts.length === 2 && knownLabels.includes(parts[1].toLowerCase())) {
    return parts[0];
  }
  return trimmed;
}

function calculateDangerScore(label: string): { score: number; riskLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical' } {
  switch (label.toLowerCase()) {
    case 'benign':
      return { score: 0, riskLevel: 'safe' };
    case 'defacement':
      return { score: 65, riskLevel: 'medium' };
    case 'phishing':
      return { score: 85, riskLevel: 'high' };
    case 'malware':
      return { score: 95, riskLevel: 'critical' };
    default:
      return { score: 50, riskLevel: 'low' };
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Invalid URL provided' }, { status: 400 });
    }

    const cleanedUrl = extractUrl(url);
    const normalizedUrl = normalizeUrl(cleanedUrl);
    if (!normalizedUrl) {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    const db = getDatabase();

    // Query the database for the normalized URL
    const result = db.prepare('SELECT label FROM scan_results WHERE url = ? LIMIT 1').get(normalizedUrl) as { label: string } | undefined;

    if (result) {
      const isMalicious = result.label !== 'benign';
      const { score, riskLevel } = calculateDangerScore(result.label);
      return NextResponse.json({
        isMalicious,
        label: result.label,
        score,
        riskLevel,
        message: isMalicious ? `This URL is classified as ${result.label}` : 'This URL appears to be safe'
      });
    } else {
      return NextResponse.json({
        isMalicious: false,
        label: null,
        score: 0,
        riskLevel: 'safe' as const,
        message: 'URL not found in database. It may be safe or not yet analyzed.'
      });
    }
  } catch (error) {
    console.error('Error checking URL:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}