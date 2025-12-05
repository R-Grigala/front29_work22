const addNewUserBtn = document.getElementById("addNewUser");
const userFormDialog = document.getElementById("userFormDialog");

// tbody სადაც გამოვიტანთ იუზერების სიას
const usersTableBody = document.querySelector("#usersTableBody");

try {
	addNewUserBtn.addEventListener("click", () => {
		// ფორმის გასუფთავება create რეჟიმისთვის
		regForm.reset();
		userId.value = ""; // hidden input, ეუბნება submit-ს რომ create უნდა
		userFormDialog.showModal();
	});

	userFormDialog.querySelector("#close").addEventListener("click", () => {
		userFormDialog.close();
	});
} catch (err) {
	console.log("Element not found: ", err);
} finally {
	// console.log("User form dialog script executed");
}

function getAllCountries() {
	fetch("https://restcountries.com/v3.1/all?fields=name,flags")
		.then((res) => {
			return res.json();
		})
		.then((result) => {
			console.log(
				result.find((country) => country.name.official === "Georgia")
			);
		})
		.catch((err) => {
			console.log("error message: ", err);
		})
		.finally(() => {
			console.log("fetch attempt finished");
		});
}

const createUserUrl = "https://borjomi.loremipsum.ge/api/register", //method POST  ყველა ველი სავალდებულო
	getAllUsersUrl = "https://borjomi.loremipsum.ge/api/all-users", //method GET
	getSingleUserUrl = "https://borjomi.loremipsum.ge/api/get-user/", //id, method  GET
	updateUserUrl = "https://borjomi.loremipsum.ge/api/update-user/", //id, method PUT  ყველა ველი სავალდებულო
	deleteUserUrl = "https://borjomi.loremipsum.ge/api/delete-user/"; //id, method DELETE

const regForm = document.querySelector("#registration-form"),
	userName = regForm.querySelector("#userName"),
	userSurname = regForm.querySelector("#userSurname"),
	userEmail = regForm.querySelector("#userEmail"),
	userPhone = regForm.querySelector("#userPhone"),
	userPersonalID = regForm.querySelector("#userPersonalId"),
	userZip = regForm.querySelector("#userZipCode"),
	// userGender-ს submit-ის დროს წავიღებთ checked-ით
	userId = regForm.querySelector("#userId"); // hidden input

const dataExample = {
	first_name: "test1234",
	last_name: "test1234",
	phone: "123456789",
	id_number: "12345678909",
	email: "test@gmail.com",
	gender: "female",
	zip_code: "1245",
};

function userActions() {
	// 1. ცხრილში ღილაკებზე უნდა მიამაგროთ event listener-ები

	const editBtns = document.querySelectorAll(".edit-btn");
	const deleteBtns = document.querySelectorAll(".delete-btn");

	// 4. Delete ღილაკი
	deleteBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			const id = btn.dataset.userId;
			// წავშალოთ სერვერზე
			deleteUser(id);
			// HTMLიდან წაშლა შეგვიძლია იმისა, რომ თავიდან წამოვიღოთ დატა (deleteUser უკვე აკეთებს getAllUsersAsync-ს)
		});
	});

	// 5*. Edit ღილაკი
	editBtns.forEach((btn) => {
		btn.addEventListener("click", async () => {
			const id = btn.dataset.userId;

			// ერთი იუზერის მიღება
			const data = await getSingleUser(id);
			// ზოგჯერ API აბრუნებს {user: {...}} ან პირდაპირ {...}
			const user = data.user || data;

			// ფორმის შევსება იუზერის ინფორმაციით
			userName.value = user.first_name;
			userSurname.value = user.last_name;
			userEmail.value = user.email;
			userPhone.value = user.phone;
			userPersonalID.value = user.id_number;
			userZip.value = user.zip_code;

			// gender
			const genderInput = regForm.querySelector(
				`[name="gender"][value="${user.gender}"]`
			);
			if (genderInput) {
				genderInput.checked = true;
			}

			// ვაწერთ აიდის hidden input-ში, რომ submit-ზე update მოხდეს
			userId.value = user.id;

			// ვხსნით მოდალს დაედითებისთვის
			userFormDialog.showModal();
		});
	});
}

async function getAllUsersAsync() {
	try {
		const respone = await fetch(getAllUsersUrl);
		const data = await respone.json();

		// 3. ცხრილში უნდა გამოვიტანოთ getAllUsersAsync ფუნქციიდან დაბრუნებული მომხმარებლების დატა.
		const users = data.users || [];

		// 2. ცხრილის HTML გენერაცია (table-ის tbody)
		usersTableBody.innerHTML = users
			.map(
				(u) => `
        <tr>
          <td>${u.id}</td>
          <td>${u.first_name}</td>
          <td>${u.last_name}</td>
          <td>${u.phone}</td>
          <td>${u.id_number}</td>
          <td>${u.email}</td>
          <td>${u.gender}</td>
          <td>${u.zip_code}</td>
          <td>
            <button class="edit-btn" data-user-id="${u.id}">Edit</button>
            <button class="delete-btn" data-user-id="${u.id}">Delete</button>
          </td>
        </tr>
      `
			)
			.join("");

		// ახალი გენერირებული ღილაკებისთვის მოვამაგროთ listener-ები
		userActions();
	} catch (err) {
		console.log("error message: ", err);
	} finally {
		// console.log("fetch attempt finished");
	}
}

getAllUsersAsync();

async function getSingleUser(id) {
	try {
		const response = await fetch(`${getSingleUserUrl}${id}`);
		const data = await response.json();
		return data;
	} catch (e) {
		console.log("Error - ", e);
	}
}

function updateUser(userObj) {
	// მიიღებს დაედითებულ ინფორმაციას და გააგზავნით სერვერზე, ისე როგორც რეგისტრაციისას
	//  method: "put",  http://borjomi.loremipsum.ge/api/update-user/${userObj.id}

	fetch(`${updateUserUrl}${userObj.id}`, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(userObj),
	})
		.then((res) => res.json())
		.then((result) => {
			// console.log("User updated successfully: ", result);

			// ფორმის reset
			regForm.reset();
			userId.value = ""; // დავბრუნდეთ create რეჟიმში
			userFormDialog.close();

			// TODO: ედიტირების შემდეგ ახლიდან წამოიღეთ დატა
			getAllUsersAsync();
		})
		.catch((err) => {
			console.error("Error updating user: ", err);
		});
}

function createNewUser(userData) {
	fetch(createUserUrl, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(userData),
	})
		.then((res) => {
			return res.json();
		})
		.then((result) => {
			// console.log("User created successfully: ", result);

			regForm.reset();
			userId.value = "";
			userFormDialog.close();

			getAllUsersAsync();
		})
		.catch((err) => {
			console.error("Error creating user: ", err);
		})
		.finally(() => {
			// console.log("Create user request finished");
		});
}

function deleteUser(id) {
	fetch(`${deleteUserUrl}${id}`, {
		method: "DELETE",
	})
		.then((res) => res.json())
		.then((data) => {
			// console.log("User deleted successfully: ", data);
			// 4. წაშლა სერვერზე + HTML-ში სიას თავიდან წამოიღებთ
			getAllUsersAsync();
		})
		.catch((err) => {
			console.error("Error deleting user: ", err);
		});
}

// 5*. Submit – create vs update
regForm.addEventListener("submit", (e) => {
	e.preventDefault();

	const userData = {
		first_name: userName.value,
		last_name: userSurname.value,
		phone: userPhone.value,
		id_number: userPersonalID.value,
		email: userEmail.value,
		gender: regForm.querySelector("[name='gender']:checked").value,
		zip_code: userZip.value,
	};

	//  TODO: თუ userId.value არის ცარიელი (თავიდან ცარიელია) მაშინ უნდა შევქმნათ  -->  createNewUser(userData);
	if (!userId.value) {
		createNewUser(userData);
	} else {
		// თუ დაედითებას ვაკეთებთ
		userData.id = userId.value;
		updateUser(userData);
	}
});
