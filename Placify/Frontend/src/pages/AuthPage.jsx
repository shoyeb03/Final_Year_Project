import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useState, useRef, useEffect } from "react";
import {
  Form,
  Button,
  Container,
  Row,
  Col,
  Card,
  Alert,
  Image,
} from "react-bootstrap";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const AuthPage = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(true);
  const [role, setRole] = useState("student");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    mobile: "",
    address: "",
    tenthMarks: "",
    twelfthMarks: "",
    profilePic: null,
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  //  Redirect already logged-in users
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRole = localStorage.getItem("role");

    if (token && userRole) {
      if (userRole === "student") navigate("/student-dashboard");
      else if (userRole === "tpo") navigate("/tpo-dashboard");
      else if (userRole === "company") navigate("/company-dashboard");
    }
  }, [navigate]);

  const toggleForm = () => {
    setIsRegister(!isRegister);
    setRole("student");
    setFormData({
      name: "",
      email: "",
      password: "",
      mobile: "",
      address: "",
      tenthMarks: "",
      twelfthMarks: "",
      profilePic: null,
    });
    setPreview(null);
    setMessage("");
  };

  const handleChange = (e) => {
    if (e.target.name === "profilePic") {
      const file = e.target.files[0];
      if (file) {
        setFormData({ ...formData, profilePic: file });
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(file);
      }
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleProfileClick = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isRegister) {
        const formDataToSend = new FormData();
        for (let key in formData) {
          if (formData[key]) formDataToSend.append(key, formData[key]);
        }
        formDataToSend.append("role", role);

        await axios.post("http://localhost:5000/api/auth/register", formDataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        setMessage(" Registration Successful! You can now log in.");
        location.reload()
        setMessageType("success");
        setIsRegister(false);
      } else {
        const res = await axios.post("http://localhost:5000/api/auth/login", {
          email: formData.email,
          password: formData.password,
        });

        const token = res.data.token;
        localStorage.setItem("token", token);

        const decodedToken = jwtDecode(token);
        const userRole = decodedToken.role;
        localStorage.setItem("role", userRole);

        //  Use navigate to avoid full reload and keep token alive
        if (userRole === "student") navigate("/student-dashboard");
        else if (userRole === "tpo") navigate("/tpo-dashboard");
        else if (userRole === "company") navigate("/company-dashboard");
        location.reload()
      }
    } catch (error) {
      setMessage(" Error: " + (error.response?.data?.message || "Something went wrong"));
      setMessageType("danger");
    }
  };

  return (
    <Container className="d-flex justify-content-center mt-5">
      <Row>
        <Col>
          <Card className="shadow-lg p-4 text-center" style={{ width: "400px" }}>
            {isRegister && (
              <div
                className="d-flex flex-column align-items-center mb-3"
                onClick={handleProfileClick}
                style={{ cursor: "pointer" }}
              >
                {preview ? (
                  <Image src={preview} roundedCircle width={80} height={80} />
                ) : (
                  <FaUserCircle size={80} color="#ccc" />
                )}
                <small className="text-muted">Click to upload</small>
              </div>
            )}

            <input
              type="file"
              name="profilePic"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleChange}
            />

            <Card.Title>{isRegister ? "Register" : "Login"}</Card.Title>

            <Form onSubmit={handleSubmit} encType="multipart/form-data">
              {message && <Alert variant={messageType}>{message}</Alert>}

              {isRegister && (
                <Form.Group className="mb-3">
                  <Form.Label>Name</Form.Label>
                  <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
                </Form.Group>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control type="password" name="password" value={formData.password} onChange={handleChange} required />
              </Form.Group>

              {isRegister && (
                <Form.Group className="mb-3">
                  <Form.Label>Role</Form.Label>
                  <Form.Select name="role" value={role} onChange={(e) => setRole(e.target.value)} required>
                    <option value="student">Student</option>
                    <option value="tpo">TPO</option>
                    <option value="company">Company</option>
                  </Form.Select>
                </Form.Group>
              )}

              {isRegister && role === "student" && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Mobile</Form.Label>
                    <Form.Control type="text" name="mobile" value={formData.mobile} onChange={handleChange} required />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control type="text" name="address" value={formData.address} onChange={handleChange} required />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>10th Marks</Form.Label>
                    <Form.Control type="number" name="tenthMarks" value={formData.tenthMarks} onChange={handleChange} required />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>12th Marks</Form.Label>
                    <Form.Control type="number" name="twelfthMarks" value={formData.twelfthMarks} onChange={handleChange} required />
                  </Form.Group>
                </>
              )}

              <Button variant={isRegister ? "primary" : "success"} type="submit" className="w-100">
                {isRegister ? "Register" : "Login"}
              </Button>
            </Form>

            <div className="text-center mt-3">
              <Button variant="link" onClick={toggleForm}>
                {isRegister ? " Click to Login" : "Click to Register"}
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AuthPage;
