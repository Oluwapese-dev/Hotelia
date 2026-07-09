import * as React from 'react';
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface BookingConfirmationEmailProps {
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  reservationId: string;
  hotelName?: string;
  portalUrl?: string;
}

export const BookingConfirmationEmail = ({
  guestName,
  checkInDate,
  checkOutDate,
  totalAmount,
  reservationId,
  hotelName = 'Hotelia',
  portalUrl = 'http://localhost:3000/guest',
}: BookingConfirmationEmailProps) => {
  const formattedAmount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(totalAmount);

  return (
    <Html>
      <Head />
      <Preview>Your reservation at {hotelName} is confirmed!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Booking Confirmed</Heading>
          <Text style={text}>Hi {guestName},</Text>
          <Text style={text}>
            We're thrilled to confirm your upcoming stay with us at {hotelName}. 
            Below are the details of your reservation:
          </Text>
          
          <Section style={detailsContainer}>
            <Text style={detailText}><strong>Reservation ID:</strong> {reservationId}</Text>
            <Text style={detailText}><strong>Check-in:</strong> {checkInDate}</Text>
            <Text style={detailText}><strong>Check-out:</strong> {checkOutDate}</Text>
            <Text style={detailText}><strong>Total Amount:</strong> {formattedAmount}</Text>
          </Section>

          <Text style={text}>
            You can view your full itinerary, settle your bill, or cancel your reservation by visiting our Guest Portal.
          </Text>

          <Section style={btnContainer}>
            <Button style={button} href={portalUrl}>
              Manage Reservation
            </Button>
          </Section>

          <Hr style={hr} />
          <Text style={footer}>
            If you have any questions, simply reply to this email. We look forward to welcoming you!
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default BookingConfirmationEmail;

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '40px 20px',
  borderRadius: '8px',
  border: '1px solid #e6ebf1',
  maxWidth: '600px',
};

const h1 = {
  color: '#333',
  fontSize: '24px',
  fontWeight: '600',
  lineHeight: '40px',
  margin: '0 0 20px',
};

const text = {
  color: '#555',
  fontSize: '16px',
  lineHeight: '24px',
  marginBottom: '20px',
};

const detailsContainer = {
  backgroundColor: '#f9f9f9',
  padding: '20px',
  borderRadius: '4px',
  marginBottom: '24px',
};

const detailText = {
  margin: '4px 0',
  fontSize: '15px',
  color: '#333',
};

const btnContainer = {
  textAlign: 'center' as const,
  marginTop: '32px',
  marginBottom: '32px',
};

const button = {
  backgroundColor: '#000',
  borderRadius: '4px',
  color: '#fff',
  fontSize: '16px',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  width: '100%',
  padding: '12px',
  fontWeight: 'bold',
};

const hr = {
  borderColor: '#e6ebf1',
  margin: '20px 0',
};

const footer = {
  color: '#8898aa',
  fontSize: '14px',
  lineHeight: '24px',
};
