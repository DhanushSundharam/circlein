export const services = {
  '/services/driver-hire': {
    label: 'Hire a driver',
    scene: 'driver',
    heading: 'Hire a driver in Gobichettipalayam',
    description: 'Travel in your own car with a CircleInd driver. Request an airport drop, a daily commute or a family trip from Gobichettipalayam.',
    action: 'Request a driver',
    message: 'Hi! I need a driver for my own car. Can we confirm the pickup, timing and price?',
    guide: 'What to send with your driver request',
    details: [
      ['Where your car is parked', 'Share the pickup address and a nearby landmark. For an airport drop, include your terminal and the time you want to arrive.'],
      ['When you need the driver', 'Give the date and departure time. For a return trip, include your expected return and any stops along the way.'],
      ['Which car you’re taking', 'Mention the model and whether it has a manual or automatic gearbox. Ask CircleInd to confirm the driver’s availability and the total charge.'],
    ],
  },
  '/services/car-wash': {
    label: 'Car wash',
    scene: 'wash',
    heading: 'Car wash in Gobichettipalayam',
    description: 'Compare exterior washing, interior cleaning and full detailing for your car. Ask CircleInd for a local wash appointment in Gobichettipalayam.',
    action: 'Request a car wash',
    message: 'Hi! I’d like a car wash. Can you help me choose a package and confirm the location and price?',
    guide: 'Which wash does your car need?',
    details: [
      ['Dust or mud on the outside', 'Choose an exterior wash for a rinse, foam wash and hand clean. Ask about an express wash if you’re short on time.'],
      ['Sand, crumbs or dusty mats', 'Ask for an interior clean to vacuum the cabin, clean the mats and wipe down the dashboard.'],
      ['A deep clean inside and out', 'Choose full detailing for both the cabin and bodywork. Share your car model and preferred day to confirm the package, wash location and price.'],
    ],
  },
  '/services/mechanic': {
    label: 'Mechanic services',
    scene: 'mechanic',
    heading: 'Mechanic services in Gobichettipalayam',
    description: 'Find a local mechanic through CircleInd for routine servicing, electrical faults, brake repairs and suspension work in Gobichettipalayam.',
    action: 'Request a mechanic',
    message: 'Hi! I need a mechanic for my vehicle. Can you help me arrange an inspection?',
    guide: 'How to describe the problem',
    details: [
      ['Routine maintenance', 'Send the make, model, year and current mileage. If you know when the oil was last changed, include that too.'],
      ['Battery or electrical faults', 'Mention what happens when you turn the key and which warning lights appear. A photo of the dashboard can help the mechanic identify the issue.'],
      ['Brakes or suspension', 'Describe any noise or vibration and when you noticed it. Tell CircleInd where the vehicle is parked and ask for an inspection estimate before approving repairs.'],
    ],
  },
};
