import { useState } from "react";
import styled from "styled-components";
import {useNavigate} from "react-router-dom";
const Container = styled.div`
  display: flex;
  height: 100vh;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
`;
const Content = styled.div`
  background: #fff;
  padding: 24px;
  border-radius: 8px;
  width: 400px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);

`;
const Title = styled.h2``;
const Input = styled.input`
  width: 100%;
  padding: 10px;
  margin-bottom: 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
`;
const Button = styled.button`
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 4px;
  background: #0066ff;
  color: white;
  cursor: pointer;
`;

const Login = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("input");
  const navigate = useNavigate();

  const handleSendOtp = async () => {
  if (!phoneNumber && !email) {
    alert("Vui lòng nhập số điện thoại hoặc email");
    return;
  }
  const res = await fetch("http://localhost:3000/createAccessCode", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber, email }),
  });
  const data = await res.json();
  if (data.success) {
    alert("OTP (Test mode): " + data.otp);
    setStep("otp");
  } else {
    alert("Send OTP thất bại");
  }
};

  const handleVerifyOTP = async () => {
    const res = await fetch("http://localhost:3000/verifyAccessCode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber, email, code: otp }),
    });
    const data = await res.json();
    if (data.success) {
       const userRes = await fetch(`http://localhost:3000/users/${phoneNumber}`);
    const userData = await userRes.json();
    if (userData.success) {
      localStorage.setItem("user", JSON.stringify({
        ...userData.user,
        role: userData.user.userType,
        phoneNumber,
        email,
      }));
    }
      alert("Authentication thành công!");
      if (phoneNumber) {
        localStorage.setItem("phoneNumber", phoneNumber);
      } else if (email) {
        localStorage.setItem("email", email);
      }
      if (data.userType === "instructor") {
        navigate("/instructor-dashboard");
      } else if (data.userType === "student") {
        navigate("/student-dashboard");
      }
    } else {
      alert(data.error);
    }
  };

  return (
    <Container>
      <Content>
        {step === "input" ? (
          <>
            <Title>Sign In</Title>
            <Input
              type="text"
              placeholder="Nhập số điện thoại hoặc email"
              value={phoneNumber || email}
              onChange={(e) => {
                const value = e.target.value;
                if (/^\d|^\+/.test(value)) {
                  setPhoneNumber(value);
                  setEmail("");
                } else {
                  setEmail(value);
                  setPhoneNumber("");
                }
              }}
            />
            <Button onClick={handleSendOtp}>Send OTP</Button>
          </>
        ) : (
          <>
            <Title>Enter OTP</Title>
            <Input
              type="text"
              placeholder="6-digit code"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <Button onClick={handleVerifyOTP}>Authentication</Button>
          </>
        )}
      </Content>
    </Container>
  );
};

export default Login;
