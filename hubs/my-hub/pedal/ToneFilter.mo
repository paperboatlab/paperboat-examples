model ToneFilter "The fuzz pedal's tone control: an RC low-pass on a 1 kHz test tone"
  constant Real pi = 3.141592653589793;
  parameter Real R(unit = "Ohm") = 10e3 "The tone pot, turned half way";
  parameter Real C(unit = "F") = 22e-9 "The tone cap";
  parameter Real f(unit = "Hz") = 1000 "The test tone";
  Real vin(unit = "V") "The drive stage's output";
  Real vout(unit = "V", start = 0, fixed = true) "To the amp";
equation
  vin = sin(2 * pi * f * time);
  R * C * der(vout) = vin - vout;
  annotation(
    experiment(StopTime = 0.003, Interval = 0.0002),
    Documentation(info = "<html><p>Cut-off 1/(2&pi;RC) &asymp; 723 Hz: the 1 kHz tone comes out at about 0.59 of its swing.</p></html>"));
end ToneFilter;
