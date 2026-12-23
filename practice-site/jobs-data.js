// Every job on the practice site. BSV Towing, its customers and its prices are made up, and the
// phone numbers come from the range kept free for movies and examples (555-0100 to 555-0199).
//
// payment is null when there was nothing to pay. paidBy is null when the customer still owes
// the money. amount is null when somebody forgot to type it in.

const card = (amount) => ({ amount, paidBy: "Card" }); // the customer paid the price plus a 3% card fee
const cash = (amount) => ({ amount, paidBy: "Cash" });
const notPaidYet = (amount) => ({ amount, paidBy: null });
const noPayment = null;

const job = (number, date, time, customer, phone, vehicle, from, to, status, payment) => ({
  number, date, time, customer, phone, vehicle, from, to, status, payment,
});

// Newest first, the way the list shows them.
export const JOBS = [
  job(1040, "12/16/2026", "8:51 AM", "Paula", "(323) 555-0182", "White 2021 Kia Forte", "Echo Park", "Highland Park", "Waiting", noPayment),
  job(1039, "12/16/2026", "8:20 AM", "Dev", "(310) 555-0114", "Black 2018 BMW 330i", "Culver City", "Mar Vista", "On the way", noPayment),
  job(1038, "12/16/2026", "7:45 AM", "Kevin", "(310) 555-0125", "Blue 2015 Ford Focus", "Santa Monica", "Inglewood", "Completed", cash(170)),
  job(1037, "12/16/2026", "6:58 AM", "Ruth", "(626) 555-0109", "Silver 2012 Toyota Prius", "Pasadena", "Altadena", "Completed", card(149.35)),

  job(1036, "12/15/2026", "9:32 PM", "Nina", "(323) 555-0118", "Red 2020 Jeep Wrangler", "Hollywood", "Palmdale", "Completed", notPaidYet(420)),
  job(1035, "12/15/2026", "8:15 PM", "Hank", "(562) 555-0139", "Green 2009 Honda CR-V", "Long Beach", "Lakewood", "Canceled", noPayment),
  job(1034, "12/15/2026", "7:28 PM", "Omar", "(818) 555-0103", "White 2017 Ford Transit", "Van Nuys", "Sylmar", "Completed", card(231.75)),
  job(1033, "12/15/2026", "6:40 PM", "Iris", "(213) 555-0129", "Gray 2016 Mazda 3", "Koreatown", "Koreatown", "Completed", cash(95)),
  job(1032, "12/15/2026", "5:55 PM", "Grace", "(213) 555-0191", "Black 2022 Ford F-150", "Downtown", "Bakersfield", "Completed", card(659.2)),
  job(1031, "12/15/2026", "5:12 PM", "Joy", "(424) 555-0107", "White 2014 Nissan Altima", "Torrance", "Gardena", "Completed", card(null)),
  job(1030, "12/15/2026", "4:31 PM", "Sofia", "(626) 555-0162", "Blue 2019 Hyundai Elantra", "Alhambra", "El Monte", "Canceled", noPayment),
  job(1029, "12/15/2026", "3:47 PM", "Victor", "(424) 555-0186", "Gray 2013 Chevrolet Tahoe", "El Segundo", "Compton", "Completed", cash(260)),
  job(1028, "12/15/2026", "3:05 PM", "Aisha", "(562) 555-0174", "Red 2018 Toyota Corolla", "Downey", "Norwalk", "Completed", card(200.85)),
  job(1027, "12/15/2026", "2:26 PM", "Carmen", "(213) 555-0155", "Silver 2010 Honda Accord", "Boyle Heights", "Vernon", "Completed", card(185.4)),
  job(1026, "12/15/2026", "1:50 PM", "Walt", "(747) 555-0131", "Tan 2007 Buick LaCrosse", "Burbank", "Sun Valley", "Completed", cash(155)),
  job(1025, "12/15/2026", "1:18 PM", "Ben", "(818) 555-0144", "Black 2016 Dodge Charger", "Encino", "Reseda", "Gone on arrival", cash(75)),
  job(1024, "12/15/2026", "12:33 PM", "Tom", "(747) 555-0159", "White 2011 Toyota Camry", "Glendale", "Eagle Rock", "Completed", cash(145)),
  job(1023, "12/15/2026", "11:41 AM", "Elena", "(626) 555-0133", "Blue 2020 Subaru Outback", "Arcadia", "West Covina", "Completed", card(247.2)),
  job(1022, "12/15/2026", "11:02 AM", "Kevin", "(310) 555-0125", "Blue 2015 Ford Focus", "Santa Monica", "Inglewood", "Canceled", noPayment),
  job(1021, "12/15/2026", "10:24 AM", "Carmen", "(213) 555-0155", "Silver 2010 Honda Accord", "Boyle Heights", "Boyle Heights", "Completed", cash(80)),
  job(1020, "12/15/2026", "9:46 AM", "Marcus", "(310) 555-0168", "Gray 2021 Tesla Model 3", "Westwood", "Hawthorne", "Completed", notPaidYet(275)),
  job(1019, "12/15/2026", "9:20 AM", "Priya", "(818) 555-0121", "White 2019 Honda Civic", "Studio City", "North Hollywood", "Completed", card(190.55)),
  job(1018, "12/15/2026", "8:37 AM", "Luis", "(323) 555-0147", "Black 2008 Ford Ranger", "East Hollywood", "Lincoln Heights", "Completed", cash(210)),
  job(1017, "12/15/2026", "7:49 AM", "Dana", "(213) 555-0112", "Red 2017 Volkswagen Jetta", "Silver Lake", "Chinatown", "Completed", card(169.95)),
  job(1016, "12/15/2026", "6:30 AM", "Pete", "(562) 555-0116", "Green 2005 Toyota Tacoma", "Signal Hill", "Paramount", "Completed", cash(135)),

  job(1015, "12/14/2026", "7:18 PM", "Lena", "(424) 555-0152", "White 2018 Kia Soul", "Redondo Beach", "Lawndale", "Completed", card(159.65)),
  job(1014, "12/14/2026", "4:02 PM", "Andre", "(323) 555-0165", "Gray 2014 Honda Odyssey", "Los Feliz", "Atwater Village", "Completed", cash(120)),
  job(1013, "12/14/2026", "10:55 AM", "Mei", "(626) 555-0148", "Blue 2022 Toyota RAV4", "San Gabriel", "Rosemead", "Canceled", noPayment),
  job(1012, "12/13/2026", "9:40 PM", "Oscar", "(818) 555-0170", "Black 2012 Nissan Sentra", "Pacoima", "San Fernando", "Completed", cash(150)),
  job(1011, "12/13/2026", "1:25 PM", "Faye", "(310) 555-0193", "Silver 2016 Lexus IS 200t", "Venice", "Westchester", "Completed", card(180.25)),
  job(1010, "12/12/2026", "8:08 PM", "Jonah", "(213) 555-0137", "White 2013 Chevrolet Malibu", "Westlake", "Pico-Union", "Completed", cash(110)),
  job(1009, "12/12/2026", "11:32 AM", "Bea", "(747) 555-0111", "Red 2015 Mazda CX-5", "Tujunga", "La Crescenta", "Canceled", noPayment),
  job(1008, "12/11/2026", "5:47 PM", "Sam", "(562) 555-0188", "Gray 2019 Ram 1500", "Whittier", "La Mirada", "Completed", card(216.3)),
  job(1007, "12/11/2026", "9:14 AM", "Tess", "(424) 555-0123", "Blue 2011 Volkswagen Golf", "Hawthorne", "Hermosa Beach", "Completed", cash(140)),
  job(1006, "12/10/2026", "3:36 PM", "Ivan", "(323) 555-0104", "Black 2017 Honda Fit", "Glassell Park", "Cypress Park", "Completed", cash(105)),
  job(1005, "12/10/2026", "8:22 AM", "Noor", "(818) 555-0158", "White 2020 Toyota Sienna", "Tarzana", "Canoga Park", "Completed", card(175.1)),
  job(1004, "12/09/2026", "6:51 PM", "Cal", "(310) 555-0146", "Green 1999 Jeep Cherokee", "Playa Vista", "Carson", "Completed", cash(190)),
  job(1003, "12/09/2026", "12:10 PM", "Vera", "(213) 555-0173", "Silver 2008 Toyota Yaris", "Arts District", "Elysian Park", "Canceled", noPayment),
  job(1002, "12/08/2026", "4:44 PM", "Elena", "(626) 555-0133", "Blue 2020 Subaru Outback", "Monrovia", "Arcadia", "Completed", cash(130)),
  job(1001, "12/08/2026", "10:05 AM", "Gus", "(562) 555-0127", "Tan 2003 Ford Explorer", "Bellflower", "Cerritos", "Completed", cash(160)),
];
