/// <reference types="npm:@types/react@18.3.1" />

import * as react from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>your verification code</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={{ color: 'hsl(155, 35%, 24%)', fontSize: '16px', fontWeight: 'bold', margin: '0 0 24px' }}>coach z</Text>
        <Heading style={h1}>confirm reauthentication</Heading>
        <Text style={text}>use the code below to confirm your identity:</Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={footer}>
          this code will expire shortly. if you didn't request this, you can
          safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default reauthenticationemail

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
const codeStyle = {
  fontFamily: 'Courier, monospace',
  fontSize: '22px',
  fontFamily: 'Fraunces, Georgia, serif',
  fontWeight: 'bold' as const,
  color: 'hsl(150, 15%, 14%)',
  margin: '0 0 30px',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
