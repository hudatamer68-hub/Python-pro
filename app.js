
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.lessons-container')) {
        
        const allSections = document.querySelectorAll('.lesson-section');
        const mainTopics = document.querySelectorAll('.main-topic');
        const lessonLinks = document.querySelectorAll('.lesson-link');
        function switchLessonContent(targetId) {
            
            
            allSections.forEach(section => {
                section.style.display = 'none';
                section.classList.remove('active');
            });

           
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.style.display = 'block';
                targetElement.classList.add('active'); 
            }
        }
        
        lessonLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault(); 
                
                const targetId = this.getAttribute('href'); 
                switchLessonContent(targetId);
                lessonLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            });
        }); 
        mainTopics.forEach(topic => {
            topic.addEventListener('click', function(e) {
                const subTopicsList = this.parentElement.querySelector('.sub-topics'); 

                if (subTopicsList) {
                    e.preventDefault();
                    document.querySelectorAll('.sub-topics').forEach(sub => {
                        if (sub !== subTopicsList) {
                            sub.classList.remove('open');
                        }
                    });
                    subTopicsList.classList.toggle('open');
                } else {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    switchLessonContent(targetId);
                    lessonLinks.forEach(l => l.classList.remove('active'));
                    this.classList.add('active'); 
                }
            });
        });
        
        switchLessonContent('#welcome-message');
        
    }
});