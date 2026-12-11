const contactForm = document.querySelector('.contact-form');
const formStatus = contactForm.querySelector('.form-status');

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  formStatus.textContent = 'Your details passed validation. This local demo did not send a message.';
});

contactForm.addEventListener('input', () => {
  formStatus.textContent = '';
});

const story = document.querySelector('.story-dialog');
document.querySelector('.read-story').addEventListener('click', () => story.showModal());

const accordion = document.querySelector('.accordion');
const questions = [...accordion.querySelectorAll('details')];

questions.forEach((question) => {
  question.addEventListener('toggle', () => {
    if (question.open) {
      questions.filter((other) => other !== question).forEach((other) => {
        other.open = false;
      });
    }
  });
});
