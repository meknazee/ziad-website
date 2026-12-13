/// <reference types="npm:@types/react@18.3.1" />

import * as react from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head>
      <style>{darkModeCss}</style>
    </Head>
    <Preview>confirm your email for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={{ color: 'hsl(155, 35%, 24%)', fontSize: '16px', fontWeight: 'bold', margin: '0 0 24px' }}>coach z</Text>
        <Heading style={h1}>confirm your email</Heading>
        <Text style={text}>
          thanks for signing up for{' '}
          <Link href={siteUrl} style={link}>
            <strong>{siteName}</strong>
          </Link>
          !
        </Text>
        <Text style={text}>
          please confirm your email address (
          <Link href={`mailto:${recipient}`} style={link}>
            {recipient}
          </Link>
          ) by clicking the button below:
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          verify email
        </Button>
        <Text style={footer}>
          if you didn't create an account, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default signupemail

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '32px 28px', maxWidth: '560px', borderTop: '4px solid hsl(18, 70%, 52%)' }
const h1 = {
  fontSize: '22px',
  fontFamily: 'Fraunces, Georgia, serif',
  fontWeight: 'bold' as const,
  color: 'hsl(150, 15%, 14%)',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: 'hsl(150, 8%, 38%)',
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const link = { color: 'inherit', textDecoration: 'underline' }
const button = {
  backgroundColor: 'hsl(155, 35%, 24%)',
  color: 'hsl(45, 33%, 97%)',
  fontSize: '14px',
  border: '1px solid hsl(155, 35%, 24%)',
  borderRadius: '8px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
// Rendered as a text child, which React may HTML-escape: keep this CSS free of >, &, and quotes.
const darkmodecss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: hsl(155, 35%, 24%) !important; color: hsl(45, 33%, 97%) !important; }
  }
  [data-ogsc] .dm-btn { background-color: hsl(155, 35%, 24%) !important; color: hsl(45, 33%, 97%) !important; }
  [data-ogsb] .dm-btn { background-color: hsl(155, 35%, 24%) !important; color: hsl(45, 33%, 97%) !important; }
`
